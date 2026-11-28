const { authenticate, canAccessChild } = require('./auth');
const { makeSummary } = require('./summaryProvider');
function allowed(req,res,db,roles) {
  const id=Number(req.params.childId);
  if (!Number.isSafeInteger(id)||id<1) {res.status(400).json({error:'Invalid child ID.'});return null;}
  const access=canAccessChild(db,id,req.user);
  if (!access.allowed||!roles.includes(req.user.role)) {res.status(403).json({error:'Not permitted.'});return null;}
  return access.child;
}
function dateOK(v) {
  return typeof v==='string' && /^\d{4}-\d\d-\d\d$/.test(v) &&
    !Number.isNaN(Date.parse(v+'T00:00:00Z')) && new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
}
function dates(week) {
  if (!dateOK(week)||new Date(week+'T00:00:00Z').getUTCDay()!==1) return null;
  const d=new Date(week+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+7);
  return [week,d.toISOString().slice(0,10)];
}
function observations(db,id) {
  return db.prepare('SELECT o.id,o.observed_on AS observedOn,o.note,o.edited,o.author_id AS authorId,u.name AS author FROM observations o JOIN users u ON u.id=o.author_id WHERE o.child_id=? ORDER BY o.observed_on DESC,o.id DESC').all(id).map(x=>({...x,edited:!!x.edited}));
}
function docInfo(row) {
  return {id:row.id,name:row.file_name,type:row.mime_type,uploader:row.uploader_name,uploadedAt:row.created_at,size:row.byte_length};
}
function getDoc(req,res,db) {
  const id=Number(req.params.id);
  if (!Number.isSafeInteger(id)||id<1) {res.status(400).json({error:'Invalid document.'});return null;}
  const row=db.prepare('SELECT d.*,u.name AS uploader_name FROM documents d JOIN users u ON u.id=d.uploaded_by WHERE d.id=?').get(id);
  if (!row) {res.status(404).json({error:'Document not found.'});return null;}
  if(!['parent','specialist'].includes(req.user.role)||!canAccessChild(db,row.child_id,req.user).allowed) {
    res.status(403).json({error:'Not permitted.'});return null;
  }
  return row;
}
function registerWeek10Routes(app,db) {
  // M5 specialist-written observations and edited marker.
  app.get('/api/children/:childId/observations',authenticate,(req,res)=>{
    const child=allowed(req,res,db,['parent','specialist']);if(!child)return;
    res.json(observations(db,child.id));
  });
  app.post('/api/children/:childId/observations',authenticate,(req,res)=>{
    const child=allowed(req,res,db,['specialist']);if(!child)return;
    const {observedOn,note}=req.body||{};
    if(!dateOK(observedOn)||typeof note!=='string'||!note.trim()||note.length>2000) return res.status(400).json({error:'Valid date and note (max 2000 characters) required.'});
    const id=db.prepare('INSERT INTO observations(child_id,author_id,observed_on,note) VALUES(?,?,?,?)').run(child.id,req.user.id,observedOn,note.trim()).lastInsertRowid;
    res.status(201).json({id:Number(id),observedOn,note:note.trim(),edited:false});
  });
  app.patch('/api/observations/:id',authenticate,(req,res)=>{
    const id=Number(req.params.id);
    if(!Number.isSafeInteger(id)||id<1)return res.status(400).json({error:'Invalid entry ID.'});
    const row=db.prepare('SELECT * FROM observations WHERE id=?').get(id);
    if(!row)return res.status(404).json({error:'Not found.'});
    if(req.user.role!=='specialist'||row.author_id!==req.user.id||!canAccessChild(db,row.child_id,req.user).allowed)
      return res.status(403).json({error:'Only the linked author can edit.'});
    const note=req.body?.note;
    if(typeof note!=='string'||!note.trim()||note.length>2000)return res.status(400).json({error:'Valid note required.'});
    db.prepare('UPDATE observations SET note=?,edited=1,edited_at=? WHERE id=?').run(note.trim(),new Date().toISOString(),id);
    res.json({id,note:note.trim(),edited:true});
  });
  // M6: size-limited base64 JSON uploads; signature checks; file bytes live in SQLite.
  app.get('/api/children/:childId/documents',authenticate,(req,res)=>{
    const child=allowed(req,res,db,['parent','specialist']);if(!child)return;
    res.json(db.prepare('SELECT d.id,d.file_name,d.mime_type,d.byte_length,d.created_at,u.name AS uploader_name FROM documents d JOIN users u ON u.id=d.uploaded_by WHERE d.child_id=? ORDER BY d.id DESC').all(child.id).map(docInfo));
  });
  app.post('/api/children/:childId/documents',authenticate,(req,res)=>{
    const child=allowed(req,res,db,['parent','specialist']);if(!child)return;
    const {name,type,base64}=req.body||{};
    if(typeof name!=='string'||!name.trim()||name.length>120||/[\\\/\x00-\x1f]/.test(name)||
      typeof type!=='string'||typeof base64!=='string'||base64.length>4200000||
      !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(base64))
      return res.status(400).json({error:'Invalid file metadata or encoded data.'});
    const data=Buffer.from(base64,'base64');
    if(!data.length||data.length>3*1024*1024)return res.status(400).json({error:'File must be 1 byte to 3 MB.'});
    const pdf=data.subarray(0,5).toString()==='%PDF-';
    const png=data.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex'));
    const jpg=data.subarray(0,3).equals(Buffer.from('ffd8ff','hex'));
    const gif=data.subarray(0,6).toString()==='GIF87a'||data.subarray(0,6).toString()==='GIF89a';
    if(!((type==='application/pdf'&&pdf)||(type==='image/png'&&png)||(type==='image/jpeg'&&jpg)||(type==='image/gif'&&gif)))
      return res.status(400).json({error:'Only valid PDF, PNG, JPEG and GIF files supported.'});
    const result=db.prepare('INSERT INTO documents(child_id,uploaded_by,file_name,mime_type,byte_length,file_data,created_at) VALUES(?,?,?,?,?,?,?)')
      .run(child.id,req.user.id,name.trim(),type,data.length,data,new Date().toISOString());
    const row=db.prepare('SELECT d.id,d.file_name,d.mime_type,d.byte_length,d.created_at,u.name AS uploader_name FROM documents d JOIN users u ON u.id=d.uploaded_by WHERE d.id=?').get(result.lastInsertRowid);
    res.status(201).json(docInfo(row));
  });
  app.get('/api/documents/:id/download',authenticate,(req,res)=>{
    const row=getDoc(req,res,db);if(!row)return;
    res.set('Content-Type',row.mime_type).set('X-Content-Type-Options','nosniff')
      .set('Content-Disposition','attachment; filename="document-'+row.id+'"');
    res.send(row.file_data);
  });
  // M7: due-date week [Monday, next Monday), both total and per-area.
  app.get('/api/children/:childId/statistics',authenticate,(req,res)=>{
    const child=allowed(req,res,db,['parent','specialist']);if(!child)return;
    const range=dates(req.query.week);if(!range)return res.status(400).json({error:'week must be a Monday (YYYY-MM-DD).'});
    const rows=db.prepare('SELECT area,done FROM tasks WHERE child_id=? AND due_date>=? AND due_date<?').all(child.id,...range);
    const total=rows.length,completed=rows.filter(x=>x.done).length,groups={};
    for(const row of rows) {groups[row.area]??={area:row.area,total:0,completed:0};groups[row.area].total++;if(row.done)groups[row.area].completed++;}
    const calc=x=>x.total?Math.round(x.completed*10000/x.total)/100:0;
    res.json({week:range[0],total,completed,percentage:calc({total,completed}),byArea:Object.values(groups).sort((a,b)=>a.area.localeCompare(b.area)).map(g=>({...g,percentage:calc(g)}))});
  });
  // M8: strictly role-scoped inputs; never send child records or other child data.
  app.post('/api/children/:childId/summary',authenticate,async(req,res)=>{
    const child=allowed(req,res,db,['parent','specialist']);if(!child)return;
    const range=dates(req.body?.week);if(!range)return res.status(400).json({error:'Select a Monday week.'});
    const tasks=db.prepare('SELECT id,title,area,done FROM tasks WHERE child_id=? AND due_date>=? AND due_date<? ORDER BY id').all(child.id,...range);
    const events=db.prepare('SELECT id,title FROM events WHERE child_id=? AND starts_at>=? AND starts_at<? ORDER BY id')
      .all(child.id,range[0]+'T00:00:00.000Z',range[1]+'T00:00:00.000Z');
    const notes=observations(db,child.id).filter(o=>o.observedOn>=range[0]&&o.observedOn<range[1]);
    const sources=[...tasks.map(t=>({kind:'task',id:t.id,label:t.title})),
      ...events.map(e=>({kind:'event',id:e.id,label:e.title})),
      ...notes.map(o=>({kind:'observation',id:o.id,label:'Observation '+o.observedOn}))];
    const context={week:range[0],role:req.user.role,tasks:tasks.map(t=>({title:t.title,area:t.area,done:!!t.done})),
      events:events.map(e=>({title:e.title})),observations:notes.map(o=>({note:o.note,observedOn:o.observedOn}))};
    try{
      const summary=await makeSummary(context);
      const record=db.prepare('INSERT INTO ai_summaries(child_id,requested_by,week_start,role,summary_text,source_ids_json) VALUES(?,?,?,?,?,?)')
        .run(child.id,req.user.id,range[0],req.user.role,summary,JSON.stringify(sources));
      res.status(201).json({id:Number(record.lastInsertRowid),label:'AI-generated',mode:process.env.AI_MODE==='gemini'?'gemini':'mock',text:summary,sources});
    }catch(e){res.status(502).json({error:'AI summary provider unavailable. Check the server-side GEMINI_API_KEY, model and network connection.'});}
  });
  app.post('/api/summaries/:id/feedback',authenticate,(req,res)=>{
    const id=Number(req.params.id),feedback=req.body?.feedback;
    if(!Number.isSafeInteger(id)||id<1||!['helpful','incorrect'].includes(feedback))return res.status(400).json({error:'Invalid feedback.'});
    const row=db.prepare('SELECT * FROM ai_summaries WHERE id=?').get(id);
    if(!row)return res.status(404).json({error:'Summary not found.'});
    if(row.requested_by!==req.user.id||!canAccessChild(db,row.child_id,req.user).allowed)return res.status(403).json({error:'Not permitted.'});
    db.prepare('UPDATE ai_summaries SET feedback=? WHERE id=?').run(feedback,id);
    res.json({id,feedback});
  });
}
module.exports={registerWeek10Routes};
