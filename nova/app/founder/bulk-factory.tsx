'use client';
import { useEffect,useRef,useState } from 'react';
import catalog from './bulk-catalog.json';
import { type Row,type Story,type Draft,mergeRows,validateStory,getLocal,putLocal,generateStory,drawScene,renderStory } from './bulk-engine';
const field='w-full p-3 rounded-xl bg-[#211638] border border-violet-400/40 text-white';
const btn='bg-violet-700 rounded-xl px-4 py-3 font-bold disabled:opacity-40';
const seeds=catalog.storyboards as Record<string,{story:Story}>;
const initial=mergeRows([],catalog.rows);
const api=process.env.NEXT_PUBLIC_SUPABASE_URL;
const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
function rowKey(row:Row){return 'draft:'+row.id.toLowerCase();}
function download(name:string,blob:Blob){const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),3000);}
function auth(token:string){if(!api||!key)throw Error('Existing Supabase configuration missing.');return {apikey:key,Authorization:'Bearer '+token};}
export default function BulkFactory({token}:{token:string}){
  const [rows,setRows]=useState<Row[]>(initial),[grade,G]=useState(6),[subject,S]=useState('All subjects'),[chosen,C]=useState<string[]>([]),[drafts,D]=useState<Record<string,Draft>>({}),[busy,B]=useState(false),[ready,R]=useState(false),[status,N]=useState(''),[current,U]=useState<Row|null>(null),[preview,P]=useState(''),[free,F]=useState(false),[aiVoice,AV]=useState(false),[topic,T]=useState(''),[newSubject,NS]=useState('Mathematics');
  const canvas=useRef<HTMLCanvasElement>(null),stop=useRef(false),running=useRef(false);
  const visible=rows.filter(r=>r.grade===grade&&(subject==='All subjects'||r.subject===subject));
  const subjects=[...new Set(rows.filter(r=>r.grade===grade).map(r=>r.subject))].sort();
  useEffect(()=>{let live=true;async function restore(){try{
    const all=mergeRows(initial,await getLocal<Row[]>('catalog')||[]);const record:Record<string,Draft>={};
    for(const row of all){const stored=await getLocal<Draft>(rowKey(row));if(stored)record[row.id]=stored;else if(seeds[row.id])record[row.id]={story:validateStory(seeds[row.id].story)};}
    if(live){setRows(all);D(record);}
  }catch(e){if(live)N('Local storage unavailable: '+String(e));}finally{if(live)R(true);}}void restore();return()=>{live=false;stop.current=true;};},[]);
  useEffect(()=>{return()=>{if(preview)URL.revokeObjectURL(preview);};},[preview]);
  async function save(row:Row,draft:Draft){await putLocal(rowKey(row),draft);D(old=>({...old,[row.id]:draft}));}
  async function add(next:Row[]){await putLocal('catalog',next);setRows(next);}
  function view(row:Row){U(row);const draft=drafts[row.id];P(draft?.video?URL.createObjectURL(draft.video):'');if(draft?.story&&canvas.current)drawScene(canvas.current,row,draft.story,0,0);}
  function toggle(id:string){C(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);}
  async function run(mode:'scripts'|'videos'){
    if(running.current||!ready)return;
    const work=visible.filter(r=>chosen.includes(r.id));if(!work.length){N('Select at least one lesson.');return;}
    if(!free&&(work.some(row=>!drafts[row.id])||(mode==='videos'&&aiVoice))){N('Unprepared lessons need the existing AI script provider. Confirm it has free quota or select ready scripts only.');return;}
    running.current=true;stop.current=false;B(true);let ctx:AudioContext|undefined;
    try {
      if(mode==='videos'){ctx=new AudioContext();await ctx.resume();}
      for(let i=0;i<work.length;i++){
        if(stop.current)break;const row=work[i];U(row);P('');N('Lesson '+(i+1)+' / '+work.length+' · '+row.topic);
        let draft=await getLocal<Draft>(rowKey(row))||drafts[row.id];
        if(!draft){draft={story:await generateStory(row,token)};await save(row,draft);}
        if(stop.current)break;
        if(canvas.current)drawScene(canvas.current,row,draft.story,0,0);
        if(mode==='videos'&&!draft.video){
          try{const video=await renderStory(canvas.current!,row,draft.story,ctx!,message=>N(row.topic+' · '+message),()=>stop.current,token,aiVoice);
            draft={story:draft.story,video};await save(row,draft);
          }catch(e){await save(row,{...draft,error:e instanceof Error?e.message:String(e)});throw e;}
        }
        if(draft.video)P(URL.createObjectURL(draft.video));
      }
      N(stop.current?'Queue paused. Completed lessons and audio are saved.':'Selected queue complete. Review videos before approving.');
    }catch(e){N('Queue stopped: '+(e instanceof Error?e.message:String(e))+' Saved drafts are retained.');}
    finally{if(ctx && ctx.state!=='closed')await ctx.close().catch(()=>{});B(false);running.current=false;}
  }
  async function publish(row:Row,draft:Draft){
    if(!draft.approved||!draft.video||busy)return;
    B(true);N('Publishing approved video…');
    const path=encodeURIComponent(row.id).replace(/%/g,'_').slice(0,150)+'-'+crypto.randomUUID()+ (draft.video.type.includes('mp4')?'.mp4':'.webm');
    try{
      if(draft.video.size>45*1024*1024)throw Error('Video exceeds 45 MB free-tier upload limit. Download it instead.');
      const headers=auth(token);const upload=await fetch(api+'/storage/v1/object/nova-approved-videos/'+path,{method:'POST',headers:{...headers,'Content-Type':draft.video.type||'video/webm'},body:draft.video});
      if(!upload.ok)throw Error('Publishing storage unavailable or not configured. Existing draft retained.');
      const data={lesson_id:row.id,grade:row.grade,subject:row.subject,chapter:row.chapter,title:draft.story.title,object_path:path};
      const p=await fetch(api+'/rest/v1/nova_published_videos?on_conflict=lesson_id',{method:'POST',headers:{...headers,'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(data)});
      if(!p.ok){await fetch(api+'/storage/v1/object/nova-approved-videos/'+path,{method:'DELETE',headers}).catch(()=>{});throw Error('Publishing database unavailable. Draft retained.');}
      await save(row,{...draft,published:true});N('Published to NOVA Video Academy.');
    }catch(e){N(String(e));}finally{B(false);}
  }
  return <section className="rounded-2xl border border-cyan-400/40 bg-[#171a32] p-4 space-y-4">
    <h2 className="text-2xl font-bold text-cyan-200">NOVA Automatic Bulk Video Factory</h2>
    <p>Class 1–12 · queued storyboard and video rendering · founder review. Class 6 starter topics and two existing fraction scripts are included.</p>
    <div className="grid sm:grid-cols-2 gap-2">
      <label>Class<select className={field} disabled={busy} value={grade} onChange={e=>{G(Number(e.target.value));S('All subjects');C([]);}}>{Array.from({length:12},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}</select></label>
      <label>Subject<select className={field} disabled={busy} value={subject} onChange={e=>{S(e.target.value);C([]);}}>{['All subjects',...subjects].map(x=><option key={x}>{x}</option>)}</select></label>
    </div>
    <div className="flex flex-wrap gap-2 items-center">
      <button className={btn} disabled={busy||!ready||!visible.length} onClick={()=>C(visible.map(r=>r.id))}>Select all {visible.length}</button>
      <button className={btn} disabled={busy} onClick={()=>C([])}>Clear selection</button><span>{chosen.length} selected</span>
      <label className="rounded-xl border border-cyan-400/40 p-3 cursor-pointer">Import syllabus JSON<input className="block max-w-full" type="file" accept=".json,application/json" disabled={busy||!ready} onChange={async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;try{const data=JSON.parse(await f.text());const next=mergeRows(rows,data.rows);await add(next);for(const row of next){const story=data.storyboards?.[row.id]?.story;if(story&&!drafts[row.id])await save(row,{story:validateStory(story)});}N('Imported '+next.length+' total topics.');}catch(e){N(String(e));}}}/></label>
    </div>
    <details><summary>Add a custom chapter</summary><div className="grid sm:grid-cols-2 gap-2 mt-2"><input aria-label="Subject" className={field} value={newSubject} onChange={e=>NS(e.target.value)} placeholder="Subject"/><input aria-label="Chapter title" className={field} value={topic} onChange={e=>T(e.target.value)} placeholder="Chapter/topic"/></div><button className={btn} disabled={busy||!ready||!topic.trim()||!newSubject.trim()} onClick={async()=>{try{await add(mergeRows(rows,[{id:crypto.randomUUID(),grade,subject:newSubject,chapter:topic,topic,source:'Create an original educational lesson; verify against textbook before approving.'}]));T('');N('Topic added.');}catch(e){N(String(e));}}}>Add chapter</button></details>
    <div className="max-h-80 overflow-auto space-y-2" aria-label="Lesson queue">{visible.length?visible.map(row=>{const d=drafts[row.id];return <div key={row.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#232844] p-3"><label className="flex gap-2 items-start"><input type="checkbox" checked={chosen.includes(row.id)} disabled={busy} onChange={()=>toggle(row.id)}/><span>{row.topic}<small className="block text-slate-300">{row.subject} · {d?.published?'Published':d?.approved?'Approved':d?.video?'Rendered':d?.story?'Draft ready':'Queued'}</small></span></label><button className="text-cyan-200 underline" disabled={busy||!d} onClick={()=>view(row)}>Review</button></div>;}):<p className="text-slate-300">No chapters for this class yet. Import a class catalog or add a chapter.</p>}</div>
    <label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={free} disabled={busy} onChange={e=>F(e.target.checked)}/> Allow the existing AI provider for missing scripts or optional AI voice only if you have free quota. No billing or paid plan is activated.</label>
    <label className="flex gap-2 items-center"><input type="checkbox" checked={aiVoice} disabled={busy||!free} onChange={e=>AV(e.target.checked)}/> Optional existing AI voice (otherwise free built-in Hindi synthetic voice)</label><div className="flex flex-wrap gap-2"><button className={btn} disabled={busy||!ready||!chosen.length} onClick={()=>void run('scripts')}>Prepare selected scripts</button><button className={btn} disabled={busy||!ready||!chosen.length} onClick={()=>void run('videos')}>Generate & render selected videos</button><button className={btn} disabled={!busy} onClick={()=>{stop.current=true;N('Pausing after current scene/request…');}}>Pause queue</button></div>
    <p role="status" aria-live="polite" className="text-cyan-100">{status}</p><canvas ref={canvas} width={1280} height={720} className="w-full rounded-xl bg-[#101827]" aria-label="Animated video preview"/>
    {current&&drafts[current.id]&&(()=>{const d=drafts[current.id];return <div className="space-y-3"><h3 className="font-bold text-xl">{d.story.title}</h3>{d.error&&<p className="text-yellow-200">{d.error}</p>}{preview&&<video controls className="w-full" src={preview}/>}
      <details><summary>Review narration and chapter points ({d.story.scenes.length} scenes)</summary>{d.story.scenes.map((s,i)=><article key={i} className="p-2 border-b border-slate-600"><strong>{i+1}. {s.title}</strong><p>{s.points.join(' · ')}</p><p>{s.narration}</p></article>)}</details>
      <div className="flex flex-wrap gap-2"><button className={btn} onClick={()=>download('NOVA-storyboard.json',new Blob([JSON.stringify({row:current,story:d.story},null,2)],{type:'application/json'}))}>Download storyboard</button>{d.video&&<><button className={btn} onClick={()=>download('NOVA-'+current.grade+'-'+current.topic.replace(/[^\p{L}\p{N}-]+/gu,'-')+(d.video!.type.includes('mp4')?'.mp4':'.webm'),d.video!)}>Download video</button><button className={btn} disabled={busy||d.approved} onClick={async()=>{try{await save(current,{...d,approved:true});N('Approved on this device. Ready to publish.');}catch(e){N(String(e));}}}>{d.approved?'Approved':'Approve reviewed video'}</button><button className={btn} disabled={busy||!d.approved||d.published} onClick={()=>void publish(current,d)}>{d.published?'Published':'Publish for students'}</button></>}</div>
    </div>;})()}
    <a className="underline text-cyan-200" href="/video-academy">Open Student Video Academy</a>
    <p className="text-xs text-slate-300">Keep this tab open while recording. Videos use actual narration duration, which can differ from the 8–9 minute target. Drafts/cache stay on this browser. Publishing needs the supplied founder-only database policies.</p>
  </section>;
}
