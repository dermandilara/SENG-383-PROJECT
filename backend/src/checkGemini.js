// Local live verification only. Never commit or print your API key.
const {makeSummary}=require('../src/summaryProvider');
if(process.env.AI_MODE!=='gemini'||!process.env.GEMINI_API_KEY){
  console.error('Set AI_MODE=gemini and GEMINI_API_KEY in this terminal first.');
  process.exit(2);
}
makeSummary({role:'parent',week:'2026-11-23',tasks:[{title:'Synthetic reading task',area:'Language',done:true}],events:[],observations:[]})
 .then(text=>{console.log('Gemini live response received (synthetic data):');console.log(text);})
 .catch(err=>{console.error('Gemini test failed: '+err.message);process.exitCode=1;});
