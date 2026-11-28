const {makeSummary}=require('../src/summaryProvider');
const old={...process.env};const savedFetch=global.fetch;
const input={role:'parent',week:'2026-11-23',tasks:[{title:'Sample',area:'Language',done:true}],events:[],observations:[]};
afterEach(()=>{process.env=old;global.fetch=savedFetch;jest.restoreAllMocks();});
test('mock is deterministic and needs no external credential',async()=>{
  process.env.AI_MODE='mock';delete process.env.GEMINI_API_KEY;
  expect(await makeSummary(input)).toContain('1 of 1 tasks completed');
});
test('live Gemini adapter uses server-side key and parent-specific prompt',async()=>{
  process.env.AI_MODE='gemini';process.env.GEMINI_API_KEY='test-key-not-real';
  global.fetch=jest.fn().mockResolvedValue({ok:true,json:async()=>({candidates:[{content:{parts:[{text:'Synthetic model response'}]}}]})});
  const value=await makeSummary(input);
  expect(value).toBe('Synthetic model response');
  expect(global.fetch).toHaveBeenCalledTimes(1);
  const [url,opts]=global.fetch.mock.calls[0];
  expect(url).toContain('generativelanguage.googleapis.com/v1beta/models/');
  expect(opts.headers['x-goog-api-key']).toBe('test-key-not-real');
  const body=JSON.parse(opts.body);
  expect(body.systemInstruction.parts[0].text).toContain('parent-friendly');
  expect(body.contents[0].parts[0].text).toContain('Sample');
});
test('live Gemini adapter has specialist prompt and rejects unsupported modes',async()=>{
  process.env.AI_MODE='gemini';process.env.GEMINI_API_KEY='fake-test';
  global.fetch=jest.fn().mockResolvedValue({ok:true,json:async()=>({candidates:[{content:{parts:[{text:'Specialist text'}]}}]})});
  expect(await makeSummary({...input,role:'specialist'})).toBe('Specialist text');
  expect(JSON.parse(global.fetch.mock.calls[0][1].body).systemInstruction.parts[0].text).toContain('linked specialist');
  process.env.AI_MODE='github';
  await expect(makeSummary(input)).rejects.toThrow('retired');
});
test('no API key and provider failure do not silently fall back to mock',async()=>{
  process.env.AI_MODE='gemini';delete process.env.GEMINI_API_KEY;
  await expect(makeSummary(input)).rejects.toThrow('GEMINI_API_KEY');
  process.env.GEMINI_API_KEY='fake-test';
  global.fetch=jest.fn().mockResolvedValue({ok:false,status:403});
  await expect(makeSummary(input)).rejects.toThrow('Gemini provider HTTP 403');
});
