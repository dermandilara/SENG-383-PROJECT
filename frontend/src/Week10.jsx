import React,{useEffect,useState} from 'react';
import {localDateKey} from './weekStart';
async function request(path,token,options={}) {
  const res=await fetch(path,{...options,headers:{Authorization:'Bearer '+token,...(options.body?{'Content-Type':'application/json'}:{})}});
  if(!res.ok){const j=await res.json().catch(()=>({}));throw Error(j.error||'Request failed: '+res.status);}
  return res.status===204?null:res.json();
}
export default function Week10({token,role,userId,childId,week,refreshKey}) {
  const [observations,setObservations]=useState([]),[docs,setDocs]=useState([]),[stats,setStats]=useState(null);
  const [note,setNote]=useState(''),[observedOn,setObservedOn]=useState(()=>localDateKey(new Date()));
  const [editing,setEditing]=useState(null),[editText,setEditText]=useState('');
  const [file,setFile]=useState(null),[result,setResult]=useState(null),[error,setError]=useState('');
  const [feedback,setFeedback]=useState('');
  const [busy,setBusy]=useState(false),[version,setVersion]=useState(0);
  useEffect(()=>{
    let live=true;
    Promise.all([request('/api/children/'+childId+'/observations',token),request('/api/children/'+childId+'/documents',token),
      request('/api/children/'+childId+'/statistics?week='+encodeURIComponent(week),token)])
      .then(([a,b,c])=>{if(live){setObservations(a);setDocs(b);setStats(c);setError('');}})
      .catch(e=>{if(live)setError(e.message);});
    return()=>{live=false;};
  },[childId,token,week,refreshKey,version]);
  async function act(fn){setBusy(true);setError('');try{await fn();setVersion(v=>v+1);}catch(e){setError(e.message);}finally{setBusy(false);}}
  async function upload(e) {
    e.preventDefault();if(!file)return;
    await act(async()=>{
      const bytes=await file.arrayBuffer();
      const data=new Uint8Array(bytes);let binary='';
      for(let i=0;i<data.length;i+=8192)binary+=String.fromCharCode(...data.subarray(i,i+8192));
      await request('/api/children/'+childId+'/documents',token,{method:'POST',body:JSON.stringify({name:file.name,type:file.type,base64:btoa(binary)})});
      setFile(null);e.target.reset();
    });
  }
  async function download(id,view=false) {
    setError('');
    try{
      const res=await fetch('/api/documents/'+id+'/download',{headers:{Authorization:'Bearer '+token}});
      if(!res.ok)throw Error((await res.json()).error||'Download failed');
      const blob=await res.blob(),url=URL.createObjectURL(blob);
      if(view){window.open(url,'_blank','noopener,noreferrer');setTimeout(()=>URL.revokeObjectURL(url),60000);}
      else{const ext={'application/pdf':'.pdf','image/png':'.png','image/jpeg':'.jpg','image/gif':'.gif'}[blob.type]||'';
        const a=document.createElement('a');a.href=url;a.download='synthetic-document-'+id+ext;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
    }catch(e){setError(e.message);}
  }
  if(role==='child')return null;
  return <div className="week10">
    {error&&<p role="alert" className="error">{error}</p>}
    <section className="subsection">
      <h3>M5 — Specialist observations</h3>
      {role==='specialist'&&<form onSubmit={e=>{e.preventDefault();act(async()=>{
        await request('/api/children/'+childId+'/observations',token,{method:'POST',body:JSON.stringify({observedOn,note})});
        setNote('');
      });}}>
        <label>Observation date <input aria-label="Observation date" type="date" value={observedOn} onChange={e=>setObservedOn(e.target.value)} required/></label>
        <textarea aria-label="Observation note" placeholder="Synthetic observation" value={note} onChange={e=>setNote(e.target.value)} required maxLength={2000}/>
        <button disabled={busy}>Add observation</button>
      </form>}
      {observations.length===0?<p>No observations yet.</p>:
        <ul>{observations.map(o=><li key={o.id} id={'source-observation-'+o.id}>{o.observedOn} — {o.author}: {o.note} {o.edited&&<strong>(edited)</strong>}
          {role==='specialist'&&o.authorId===userId&&
           <button type="button" onClick={()=>{setEditing(o.id);setEditText(o.note);}}>Edit</button>}
          {editing===o.id&&<form onSubmit={e=>{e.preventDefault();act(async()=>{
            await request('/api/observations/'+o.id,token,{method:'PATCH',body:JSON.stringify({note:editText})});
            setEditing(null);
          });}}>
            <textarea aria-label="Edit observation" value={editText} onChange={e=>setEditText(e.target.value)}/>
            <button disabled={busy}>Save edit</button><button type="button" onClick={()=>setEditing(null)}>Cancel</button>
          </form>}
        </li>)}</ul>}
    </section>
    <section className="subsection">
      <h3>M6 — Documents</h3>
      <form onSubmit={upload}>
        <input type="file" aria-label="Choose document" accept=".pdf,.png,.jpg,.jpeg,.gif,application/pdf,image/*"
          onChange={e=>setFile(e.target.files?.[0]||null)}/>
        <button disabled={!file||busy}>Upload document</button>
        <small>Only synthetic PDF, PNG, JPEG or GIF; maximum 3 MB.</small>
      </form>
      {docs.length===0?<p>No documents yet.</p>:<ul>{docs.map(d=><li key={d.id}>
        {d.name} — {d.type} — {d.uploader} — {d.uploadedAt.slice(0,10)}
        <button type="button" onClick={()=>download(d.id,true)}>View</button> <button type="button" onClick={()=>download(d.id)}>Download</button>
      </li>)}</ul>}
    </section>
    <section className="subsection">
      <h3>M7 — Weekly statistics</h3>
      <p>Selected week (task due dates): {week}</p>
      {stats&&<><p><strong>{stats.completed}/{stats.total} tasks done — {stats.percentage}%</strong></p>
        {stats.total===0?<p>No tasks due this week.</p>:<ul>{stats.byArea.map(a=><li key={a.area}>
          {a.area}: {a.completed}/{a.total} — {a.percentage}%
        </li>)}</ul>}</>}
    </section>
    <section className="subsection">
      <h3>M8 — Role-based AI summary</h3>
      <p>Summarizes the selected week's authorized synthetic records; not medical advice or a diagnosis.</p>
      <button type="button" disabled={busy} onClick={()=>act(async()=>{
        const r=await request('/api/children/'+childId+'/summary',token,{method:'POST',body:JSON.stringify({week})});
        setResult(r);setFeedback('');
      })}>Generate weekly summary</button>
      {result&&<div><strong>{result.label} ({result.mode} mode)</strong>
        <p>{result.text}</p><p><strong>Source records:</strong></p>
        {result.sources.length?<ul>{result.sources.map((s,i)=><li key={i}>
          <a href={'#source-'+s.kind+'-'+s.id}>{s.kind} #{s.id}: {s.label}</a>
        </li>)}</ul>:<p>No records in selected week.</p>}
        {['helpful','incorrect'].map(value=><button key={value} type="button" disabled={busy} onClick={()=>act(async()=>{
          await request('/api/summaries/'+result.id+'/feedback',token,{method:'POST',body:JSON.stringify({feedback:value})});
          setFeedback(value);
        })}>{value==='helpful'?'Helpful':'Incorrect'}</button>)}
        {feedback&&<p role="status">Feedback saved: {feedback}</p>}
      </div>}
    </section>
  </div>;
}
