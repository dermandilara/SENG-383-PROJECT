const request=require('supertest');
const bcrypt=require('bcryptjs');
const {createApp}=require('../src/app');
const {openDatabase}=require('../src/db');
let app,db,user;
beforeEach(()=>{
  db=openDatabase(':memory:');const hash=bcrypt.hashSync('TestPass123!',4);
  user={};
  for(const [name,role] of [['parent','parent'],['otherparent','parent'],['specialist','specialist'],['other','specialist'],['child','child']]){
    user[name]=Number(db.prepare('INSERT INTO users(name,email,password_hash,role) VALUES(?,?,?,?)')
      .run(name,name+'@example.test',hash,role).lastInsertRowid);
  }
  db.prepare('INSERT INTO children(id,display_name,parent_id,user_id) VALUES(1,?,?,?)').run('Sample Child',user.parent,user.child);
  db.prepare('INSERT INTO specialist_links(child_id,specialist_id,specialist_type) VALUES(1,?,?)').run(user.specialist,'teacher');
  app=createApp(db);
});
afterEach(()=>db.close());
async function auth(name){
  const r=await request(app).post('/api/auth/login').send({email:name+'@example.test',password:'TestPass123!'});
  return 'Bearer '+r.body.token;
}
const get=(url,token)=>request(app).get(url).set('Authorization',token);
test('M5 linked specialist adds/edits, parent reads, child and unlinked denied',async()=>{
  const s=await auth('specialist'),p=await auth('parent'),c=await auth('child'),u=await auth('other');
  const created=await request(app).post('/api/children/1/observations').set('Authorization',s).send({observedOn:'2026-11-23',note:'Fictional example'});
  expect(created.status).toBe(201);
  const id=created.body.id;
  expect((await get('/api/children/1/observations',p)).body[0].edited).toBe(false);
  expect((await get('/api/children/1/observations',c)).status).toBe(403);
  expect((await get('/api/children/1/observations',u)).status).toBe(403);
  expect((await request(app).post('/api/children/1/observations').set('Authorization',p).send({observedOn:'2026-11-23',note:'No'})).status).toBe(403);
  expect((await request(app).patch('/api/observations/'+id).set('Authorization',u).send({note:'Malicious'})).status).toBe(403);
  expect((await request(app).patch('/api/observations/'+id).set('Authorization',s).send({note:'Edited synthetic example'})).status).toBe(200);
  expect((await get('/api/children/1/observations',p)).body[0]).toMatchObject({note:'Edited synthetic example',edited:true});
});
test('M6 PDF upload/download with access checks and spoof rejection',async()=>{
  const p=await auth('parent'),c=await auth('child'),u=await auth('other');
  const pdf=Buffer.from('%PDF-1.4\nSynthetic demo document\n');
  let r=await request(app).post('/api/children/1/documents').set('Authorization',p)
    .send({name:'demo.pdf',type:'application/pdf',base64:pdf.toString('base64')});
  expect(r.status).toBe(201);
  const id=r.body.id;
  expect((await get('/api/children/1/documents',p)).body[0].name).toBe('demo.pdf');
  expect((await get('/api/children/1/documents',c)).status).toBe(403);
  expect((await get('/api/children/1/documents',u)).status).toBe(403);
  expect((await get('/api/documents/'+id+'/download',p)).status).toBe(200);
  expect((await get('/api/documents/'+id+'/download',c)).status).toBe(403);
  expect((await get('/api/documents/'+id+'/download',u)).status).toBe(403);
  r=await request(app).post('/api/children/1/documents').set('Authorization',p)
    .send({name:'fake.pdf',type:'application/pdf',base64:Buffer.from('not a pdf').toString('base64')});
  expect(r.status).toBe(400);
});
test('M7 due-date week stats overall/by-area, zero week and child denied',async()=>{
  const p=await auth('parent'),c=await auth('child');
  const insert=db.prepare('INSERT INTO tasks(child_id,assigned_by,title,description,area,due_date,done) VALUES(1,?,?,?,?,?,?)');
  insert.run(user.parent,'Read','', 'Language','2026-11-24',1);
  insert.run(user.parent,'Write','', 'Language','2026-11-25',0);
  insert.run(user.parent,'Draw','', 'Motor','2026-11-26',1);
  insert.run(user.parent,'Outside','', 'Motor','2026-12-01',1);
  const r=await get('/api/children/1/statistics?week=2026-11-23',p);
  expect(r.body).toMatchObject({total:3,completed:2,percentage:66.67});
  expect(r.body.byArea).toEqual([
    {area:'Language',total:2,completed:1,percentage:50},
    {area:'Motor',total:1,completed:1,percentage:100}
  ]);
  expect((await get('/api/children/1/statistics?week=2026-11-09',p)).body).toMatchObject({total:0,percentage:0});
  expect((await get('/api/children/1/statistics?week=2026-11-24',p)).status).toBe(400);
  expect((await get('/api/children/1/statistics?week=2026-11-23',c)).status).toBe(403);
});
test('M8 role-specific deterministic summary with sources/feedback and revoked specialist',async()=>{
  const p=await auth('parent'),s=await auth('specialist'),c=await auth('child');
  const r=await request(app).post('/api/children/1/summary').set('Authorization',p).send({week:'2026-11-23'});
  expect(r.status).toBe(201);
  expect(r.body).toMatchObject({label:'AI-generated',mode:'mock',sources:[]});
  expect(r.body.text).toContain('Parent overview');
  const r2=await request(app).post('/api/children/1/summary').set('Authorization',s).send({week:'2026-11-23'});
  expect(r2.status).toBe(201);
  expect(r2.body.text).toContain('Specialist overview');
  expect((await request(app).post('/api/children/1/summary').set('Authorization',c).send({week:'2026-11-23'})).status).toBe(403);
  expect((await request(app).post('/api/summaries/'+r.body.id+'/feedback').set('Authorization',p).send({feedback:'helpful'})).status).toBe(200);
  expect((await request(app).post('/api/summaries/'+r.body.id+'/feedback').set('Authorization',s).send({feedback:'incorrect'})).status).toBe(403);
  db.prepare('DELETE FROM specialist_links WHERE specialist_id=?').run(user.specialist);
  expect((await request(app).post('/api/children/1/summary').set('Authorization',s).send({week:'2026-11-23'})).status).toBe(403);
});
