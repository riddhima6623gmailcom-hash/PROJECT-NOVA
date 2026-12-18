'use client';
import { useEffect,useRef,useState } from 'react';
import catalog from './bulk-catalog.json';
import { builtInRows,restoreRows,streamSubjects,scope } from './syllabus';
import { readyPack } from './lesson-packs';
import {likelyFull,isFullDuration,durationLabel,spokenWords,pendingReadyRows,LessonLengthError,type LessonLength} from './lesson-length';
import {prepareVisuals} from './space-visuals';
import {fullFilmDuration,loadFullFilm} from './prebuilt-film';
import { type Row,type Story,type Draft,type VoiceMode,type RenderMode,voiceBytes,mergeRows,validateStory,getLocal,readAllDrafts,putLocal,generateStory,drawScene,renderStory } from './bulk-engine';
import { notesFor,notesHtml } from './study-notes';
import SubjectNotes from './subject-notes';
import {cinematicPilotRow, cinematicPilotStory,cinematicPilotUrl,cinematicPilotPoster,cinematicOriginalUrl,cinematicVoiceSamples} from './cinematic-pilot';
const field='w-full p-3 rounded-xl bg-[#211638] border border-violet-400/40 text-white';
const btn='bg-violet-700 rounded-xl px-4 py-3 font-bold disabled:opacity-40';
const seeds=catalog.storyboards as Record<string,{story:Story}>;
const initial=builtInRows;
const api=process.env.NEXT_PUBLIC_SUPABASE_URL;
const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
function rowKey(row:Row){return 'draft:'+row.id.toLowerCase();}
function download(name:string,blob:Blob){const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),3000);}
function auth(token:string){if(!api||!key)throw Error('Existing Supabase configuration missing.');return {apikey:key,Authorization:'Bearer '+token};}
export default function BulkFactory({token}:{token:string}){
  const [rows,setRows]=useState<Row[]>(initial),[grade,G]=useState(6),[subject,S]=useState('All subjects'),[chosen,C]=useState<string[]>([]),[drafts,D]=useState<Record<string,Draft>>({}),[busy,B]=useState(false),[ready,R]=useState(false),[status,N]=useState(''),[current,U]=useState<Row|null>(null),[preview,P]=useState(''),[free,F]=useState(false),[voiceMode,VM]=useState<VoiceMode>('indic'),[voicePreview,VP]=useState(''),[topic,T]=useState(''),[newSubject,NS]=useState('Mathematics'),[stream,ST]=useState('All streams'),[query,Q]=useState(''),[readyOnly,RO]=useState(false),[renderMode,RM]=useState<RenderMode>('fast'),[length,L]=useState<LessonLength>('full');
  const canvas=useRef<HTMLCanvasElement>(null),stop=useRef(false),running=useRef(false);
  const classRows=rows.filter(r=>r.grade===grade&&(grade<11||stream==='All streams'||streamSubjects(stream).includes(r.subject)));
  const subjects=[...new Set(classRows.map(r=>r.subject))].sort();
  const visible=classRows.filter(r=>(subject==='All subjects'||r.subject===subject)&&(!readyOnly||!!drafts[r.id])&&(!query||[r.topic,r.chapter,r.book,r.subject].join(' ').toLowerCase().includes(query.toLowerCase())));
  const readyForLength=(row:Row)=>{const d=drafts[row.id];const built=readyPack(row);return length==='revision'?!!d:!!(d&&likelyFull(d.story)||built&&likelyFull(built));};
  const available=visible.filter(readyForLength);
  const pending=pendingReadyRows(available,drafts);
  const finished=rows.filter(r=>r.grade===grade&&!!drafts[r.id]?.video).length;
  useEffect(()=>{let live=true;async function restore(){try{
    const all=restoreRows(await getLocal<Row[]>('catalog')||[]);const record:Record<string,Draft>={};const saved=await readAllDrafts();
    for(const row of all){const stored=saved[rowKey(row)];if(stored){const seed=seeds[row.id]?.story;const legacy=seed&&stored.story.scenes.length===seed.scenes.length&&stored.story.scenes.every((scene,i)=>scene.title===seed.scenes[i].title)&&!stored.story.scenes.some(scene=>/[\u0900-\u097f]/.test(scene.narration));record[row.id]=legacy?{...stored,story:validateStory(seed)}:stored;if(legacy)await putLocal(rowKey(row),record[row.id]);}else if(seeds[row.id])record[row.id]={story:validateStory(seeds[row.id].story)};else {const local=readyPack(row);if(local)record[row.id]={story:validateStory(local)};}}
    if(live){setRows(all);D(record);}
  }catch(e){if(live)N('Local storage unavailable: '+String(e));}finally{if(live)R(true);}}void restore();return()=>{live=false;stop.current=true;};},[]);
  useEffect(()=>{return()=>{if(preview)URL.revokeObjectURL(preview);};},[preview]);
  useEffect(()=>()=>{if(voicePreview)URL.revokeObjectURL(voicePreview);},[voicePreview]);
  async function save(row:Row,draft:Draft){await putLocal(rowKey(row),draft);D(old=>({...old,[row.id]:draft}));}
  async function add(next:Row[]){await putLocal('catalog',next);setRows(next);}
  function view(row:Row){U(row);const draft=drafts[row.id];P(draft?.video?URL.createObjectURL(draft.video):'');if(draft?.story&&canvas.current){drawScene(canvas.current,row,draft.story,0,0);void prepareVisuals(draft.story).then(()=>{if(canvas.current)drawScene(canvas.current,row,draft.story,0,0);}).catch(()=>{});}}
  function toggle(id:string){C(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);}
  async function run(mode:'scripts'|'videos',only?:Row,replace=false,settings?:{length:LessonLength;voice:VoiceMode;render:RenderMode}){
    const desiredLength=settings?.length??length,desiredVoice=settings?.voice??voiceMode,desiredRender=settings?.render??renderMode;
    if(running.current||!ready)return;
    const selected=only?[only]:visible.filter(r=>chosen.includes(r.id));if(!selected.length){N('Select at least one lesson.');return;}
    if(!free&&mode==='videos'&&desiredVoice==='ai'){N('Choose a free local teacher voice first.');return;}
    const eligible=free?selected:selected.filter(row=>{const d=drafts[row.id],local=readyPack(row);return desiredLength==='revision'?!!d||!!local:!!(d&&likelyFull(d.story)||local&&likelyFull(local));});const skipped=selected.length-eligible.length;const work=mode==='videos'&&!replace?eligible.filter(row=>!drafts[row.id]?.video):eligible;
    if(!work.length&&eligible.length){N('All selected videos are already saved. Use Review to watch or download them.');return;}
    if(!work.length){N('No ready scripts of the selected duration. Choose Beyond Earth for a pre-narrated full lesson, switch to short revision, or enable the existing provider only if free quota is confirmed. No charge was triggered.');return;}
    running.current=true;stop.current=false;B(true);let ctx:AudioContext|undefined;let durationFailures=0;
    try {
      if(mode==='videos'){ctx=new AudioContext();await ctx.resume();}
      for(let i=0;i<work.length;i++){
        if(stop.current)break;const row=work[i];U(row);P('');N('Lesson '+(i+1)+' / '+work.length+' · '+row.topic);
        const old=await getLocal<Draft>(rowKey(row))||drafts[row.id];
        let draft=old;
        if(old?.video&&mode==='scripts'){N('Kept existing saved video and script.');continue;}
        const mismatch=old?.measuredNarrationSeconds;
        const upgrade=desiredLength==='full'&&(!old||!likelyFull(old.story)||!!mismatch&&free);
        if(!draft||upgrade){
          const local=readyPack(row);
          if(local&&(desiredLength==='revision'||likelyFull(local)))draft={story:validateStory(local)};
          else if(free)draft={story:await generateStory(row,token,desiredLength,mismatch&&old?spokenWords(old.story)*450/mismatch:undefined)};
          else {N('Skipped '+row.topic+' — full script needed.');continue;}
          // Preserve a prior rendered/published/approved draft until a replacement succeeds.
          if(!old?.video)await save(row,draft);
        }
        if(stop.current)break;
        if(canvas.current)drawScene(canvas.current,row,draft.story,0,0);
        if(mode==='videos'&&(!draft.video||replace)){
          try{const built=readyPack(row);const usePrebuilt=row.id==='class6-Science-Beyond Earth'&&desiredVoice==='indic'&&desiredLength==='full'&&built&&JSON.stringify(draft.story)===JSON.stringify(built);
            const {video,durationSeconds}=usePrebuilt?{video:await loadFullFilm(N,()=>stop.current),durationSeconds:fullFilmDuration}:await renderStory(canvas.current!,row,draft.story,ctx!,message=>N('Video '+(i+1)+' / '+work.length+' · '+row.topic+' · '+message),()=>stop.current,token,desiredVoice,desiredRender,desiredLength);
            draft={story:draft.story,video,voiceMode:desiredVoice,durationSeconds};await save(row,draft);
          }catch(e){const message=e instanceof Error?e.message:String(e);await save(row,{...(old?.video?old:draft),error:message,...(e instanceof LessonLengthError?{measuredNarrationSeconds:e.seconds}:{})});if(e instanceof LessonLengthError){durationFailures++;continue;}throw e;}
        }
        if(draft.video)P(URL.createObjectURL(draft.video));
      }
      N(stop.current?'Queue paused. Completed lessons and audio are saved.':'Selected queue complete. '+(skipped?skipped+' lessons still need scripts; no AI calls were made for them. ':'')+(durationFailures?durationFailures+' lessons need a revised 7–8 minute script. Enable existing free quota only if confirmed, then retry. ':'')+'Review videos before approving.');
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
      const data={lesson_id:row.id,grade:row.grade,subject:row.subject,chapter:row.chapter,title:draft.story.title,object_path:path,study_notes:notesFor(draft.story)};
      const p=await fetch(api+'/rest/v1/nova_published_videos?on_conflict=lesson_id',{method:'POST',headers:{...headers,'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(data)});
      if(!p.ok){await fetch(api+'/storage/v1/object/nova-approved-videos/'+path,{method:'DELETE',headers}).catch(()=>{});throw Error('Publishing database unavailable or study notes migration missing. Draft and notes retained locally.');}
      await save(row,{...draft,published:true});N('Published to NOVA Video Academy.');
    }catch(e){N(String(e));}finally{B(false);}
  }
  async function unpublish(row:Row,draft:Draft){
    if(busy||!draft.published||!window.confirm('Remove this lesson from the student library? Your local video and notes will remain.'))return;
    B(true);N('Removing lesson from student library…');
    try{
      const headers=auth(token),endpoint=api+'/rest/v1/nova_published_videos?lesson_id=eq.'+encodeURIComponent(row.id);
      const lookup=await fetch(endpoint+'&select=object_path',{headers});
      if(!lookup.ok)throw Error('Could not locate published lesson.');
      const existing=await lookup.json();
      const deleted=await fetch(endpoint,{method:'DELETE',headers:{...headers,Prefer:'return=representation'}});
      if(!deleted.ok)throw Error('Student library removal failed.');const removed=await deleted.json();if(existing.length&&!removed.length)throw Error('Student library prevented removal. Check founder authorization.');
      // Delete only the former public object after removing its listing.
      let cleaned=true;for(const entry of existing){if(typeof entry.object_path==='string'){
        const response=await fetch(api+'/storage/v1/object/nova-approved-videos/'+encodeURIComponent(entry.object_path),{method:'DELETE',headers}).catch(()=>null);
        if(!response?.ok)cleaned=false;
      }}
      await save(row,{...draft,published:false});N(cleaned?'Unpublished. Local lesson retained.':'Student listing removed. Storage cleanup needs review.');
    }catch(e){N(String(e));}finally{B(false);}
  }
  return <section className="rounded-2xl border border-cyan-400/40 bg-[#171a32] p-4 space-y-4">
    <h2 className="text-2xl font-bold text-cyan-200">NOVA Automatic Bulk Video Factory</h2>
    <p>Classes 1–12 · {rows.length} catalog entries · {Object.keys(drafts).length} ready scripts on this device.</p>
    <p className="text-sm text-slate-300">NCERT/CBSE 2026–27 core books and common senior electives, plus NOVA enrichment. Check prescribed books/electives before approval. Full lessons must run 7–8 minutes. Short revision drafts are separate and cannot be marked as full-length videos.</p>
    <section className="rounded-2xl border border-cyan-400/40 bg-[#11172b] overflow-hidden">
      <div className="p-4 space-y-2">
        <h3 className="text-xl font-bold text-cyan-200">NOVA Cinematic Studio</h3>
        <p className="font-semibold">Class 6 Science · Beyond Earth</p>
        <p className="text-sm text-slate-300">Updated Hindi-specific female narration, animated camera shots and revision recap. Ready to play without rendering. This short pilot is not the full chapter.</p>
        <video controls playsInline preload="metadata" poster={cinematicPilotPoster} src={cinematicPilotUrl} className="w-full rounded-xl bg-black" aria-label="Beyond Earth cinematic preview"/>
        <div className="grid sm:grid-cols-2 gap-3 mt-3">
          <label className="block rounded-xl bg-[#20243c] p-3 font-semibold">Voice A · Hindi female<audio controls preload="none" src={cinematicVoiceSamples.female} className="w-full mt-2"/></label>
          <label className="block rounded-xl bg-[#20243c] p-3 font-semibold">Voice B · Hindi male<audio controls preload="none" src={cinematicVoiceSamples.male} className="w-full mt-2"/></label>
        </div>
        <p className="text-xs text-slate-300">Compare these two samples before choosing a voice for future chapters. New samples use <a className="underline" href="https://huggingface.co/sulabhkatiyar/indic-tiny-tts-hindi" target="_blank" rel="noreferrer">Indic Tiny TTS: Hindi</a> by Sulabh Katiyar, trained from <a className="underline" href="https://huggingface.co/datasets/ai4bharat/Rasa" target="_blank" rel="noreferrer">AI4Bharat Rasa</a> (CC BY 4.0); Vocos (MIT). Voice A is now the default for full and revision lessons.</p>
        <a href={cinematicOriginalUrl} target="_blank" rel="noreferrer" className="text-sm text-cyan-200 underline">Compare original voice video</a>
        <div className="flex flex-wrap gap-2">
          <a href={cinematicPilotUrl} download="NOVA-Beyond-Earth-Cinematic-Preview.mp4" className={btn}>Download preview video</a>
          <button className={btn} onClick={()=>download('NOVA-Class-6-Beyond-Earth-Preview-Notes.html',new Blob([notesHtml(cinematicPilotRow,cinematicPilotStory)],{type:'text/html;charset=utf-8'}))}>Download preview notes</button>
          <button className={btn} disabled={busy||!ready} onClick={async()=>{
            try{
              const existing=drafts[cinematicPilotRow.id];
              if(existing?.video){G(6);S('Science');ST('All streams');Q('');view(cinematicPilotRow);N('Existing cinematic draft opened below.');return;}
              B(true);N('Saving the already-rendered cinematic preview…');
              const reply=await fetch(cinematicPilotUrl);if(!reply.ok)throw Error('Preview video could not be downloaded.');
              const bytes=await reply.arrayBuffer();if(!bytes.byteLength)throw Error('Preview video is empty.');
              await add(mergeRows(rows,[cinematicPilotRow]));
              const video=new Blob([bytes],{type:'video/mp4'});await save(cinematicPilotRow,{story:cinematicPilotStory,video,voiceMode:'indic',durationSeconds:31.733333});
              G(6);S('Science');ST('All streams');Q('');C([]);U(cinematicPilotRow);P(URL.createObjectURL(video));N('Preview saved. Review and approve below if you want to publish it. No new rendering was needed.');
            }catch(e){N(String(e));}finally{B(false);}
          }}> {drafts[cinematicPilotRow.id]?.video?'Review saved preview':'Save preview for founder review'}</button>
        </div>
      </div>
    </section>
    <section id="full-lesson" className="rounded-2xl border border-emerald-300/40 bg-[#142c36] p-4 space-y-2 scroll-mt-4">
      <h3 className="text-xl font-bold text-emerald-200">Full lesson ready · Class 6 Science</h3>
      <p className="font-semibold">Beyond Earth — A Space Explorer’s Mission</p>
      <p className="text-sm text-slate-200">7 min 8 sec completed video · 720p · 11 scenes · female Hindi voice, astronomy diagrams, quiz and printable notes. Open immediately after the file downloads — no rendering or voice model download.</p>
      <button className={btn} disabled={busy||!ready} onClick={async()=>{
        const row=rows.find(r=>r.id==='class6-Science-Beyond Earth');if(!row||running.current)return;
        G(6);S('Science');ST('All streams');Q('Beyond Earth');RO(false);L('full');VM('indic');C([row.id]);U(row);
        if(drafts[row.id]?.video&&isFullDuration(drafts[row.id].durationSeconds||0)){view(row);N('Saved full lesson opened below.');return;}
        if(drafts[row.id]?.video){view(row);N('Existing shorter video preserved. The completed MP4 can be downloaded using the next button.');return;}
        B(true);running.current=true;stop.current=false;P('');N('Loading already-rendered full lesson…');
        try{const video=await loadFullFilm(N,()=>stop.current);const story=readyPack(row)!;
          await save(row,{story,video,voiceMode:'indic',durationSeconds:fullFilmDuration});P(URL.createObjectURL(video));
          if(canvas.current){await prepareVisuals(story);drawScene(canvas.current,row,story,0,0);}
          N('Full movie ready · '+durationLabel(fullFilmDuration)+'. Watch, download notes, and approve for student publishing below.');
        }catch(e){N(String(e));}finally{B(false);running.current=false;}
      }}>Open completed 7–8 min lesson</button>
      <button className={btn} disabled={busy||!ready} onClick={async()=>{if(running.current)return;B(true);running.current=true;stop.current=false;try{download('NOVA-Class-6-Beyond-Earth-Full.mp4',await loadFullFilm(N,()=>stop.current));N('Full MP4 download started.');}catch(e){N(String(e));}finally{B(false);running.current=false;}}}>Download full MP4</button>
      {current?.id==='class6-Science-Beyond Earth'&&<p className="text-sm text-emerald-100">{status}</p>}
      {current?.id==='class6-Science-Beyond Earth'&&preview&&isFullDuration(drafts[current.id]?.durationSeconds||0)&&<div className="space-y-3">
        <video controls playsInline preload="metadata" className="w-full rounded-xl bg-black" src={preview} aria-label="Full Beyond Earth lesson"/>
        <div className="flex flex-wrap gap-2">
          <button className={btn} onClick={()=>download('NOVA-Beyond-Earth-Full-Notes.html',new Blob([notesHtml(current,drafts[current.id].story)],{type:'text/html;charset=utf-8'}))}>Download notes & practice</button>
          <button className={btn} disabled={busy||drafts[current.id].approved} onClick={async()=>{try{await save(current,{...drafts[current.id],approved:true});N('Approved on this device. You can now publish to students.');}catch(e){N(String(e));}}}>{drafts[current.id].approved?'Approved':'Approve reviewed lesson'}</button>
          <button className={btn} disabled={busy||!drafts[current.id].approved||drafts[current.id].published} onClick={()=>void publish(current,drafts[current.id])}>{drafts[current.id].published?'Published':'Publish to NOVA'}</button>
        </div>
      </div>}
    </section>
    <label className="block font-bold">Lesson length<select className={field} value={length} disabled={busy} onChange={e=>{L(e.target.value as LessonLength);C([]);}}><option value="full">Full lesson · 7–8 minutes (default)</option><option value="revision">Short concept revision · variable duration</option></select></label>
    <div className="grid sm:grid-cols-2 gap-2">
      <label>Class<select className={field} disabled={busy} value={grade} onChange={e=>{G(Number(e.target.value));S('All subjects');ST('All streams');C([]);Q('');}}>{Array.from({length:12},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}</select></label>
      <label>Subject<select className={field} disabled={busy} value={subject} onChange={e=>{S(e.target.value);C([]);}}>{['All subjects',...subjects].map(x=><option key={x}>{x}</option>)}</select></label>
    </div>
    {grade>=11&&<label>Stream<select className={field} disabled={busy} value={stream} onChange={e=>{ST(e.target.value);S('All subjects');C([]);}}>{['All streams','Science','Commerce','Humanities','Common'].map(x=><option key={x}>{x}</option>)}</select></label>}
    <div className="flex flex-wrap gap-2 items-center"><input aria-label="Search chapters" className={field} disabled={busy} value={query} onChange={e=>{Q(e.target.value);C([]);}} placeholder="Search chapter, book or topic"/><label className="flex gap-2 items-center text-sm"><input type="checkbox" checked={readyOnly} disabled={busy} onChange={e=>{RO(e.target.checked);C([]);}}/> Show ready lessons only</label><span className="text-sm text-cyan-200" >{visible.length} topics · {available.length} {length==='full'?'full-script candidates':'revision scripts'} ready · {finished} videos saved in Class {grade}</span></div>
    <div className="flex flex-wrap gap-2 items-center">
      <button className={btn} disabled={busy||!ready||!visible.length} onClick={()=>C(visible.map(r=>r.id))}>Select all {visible.length}</button>
      <button className={btn} disabled={busy||!ready||!available.length} onClick={()=>C(available.map(r=>r.id))}>Select ready lessons ({available.length})</button>
      <button className={btn} disabled={busy||!ready||!pending.length} onClick={()=>C(pending.map(r=>r.id))}>Resume unfinished ({pending.length})</button>
      <button className={btn} disabled={busy} onClick={()=>C([])}>Clear selection</button><span>{chosen.length} selected</span>
      <label className="rounded-xl border border-cyan-400/40 p-3 cursor-pointer">Import syllabus JSON<input className="block max-w-full" type="file" accept=".json,application/json" disabled={busy||!ready} onChange={async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;try{const data=JSON.parse(await f.text());const next=mergeRows(rows,data.rows);await add(next);for(const row of next){const story=data.storyboards?.[row.id]?.story;if(story&&!drafts[row.id])await save(row,{story:validateStory(story)});}N('Imported '+next.length+' total topics.');}catch(e){N(String(e));}}}/></label>
    </div>
    <details><summary>Add a custom chapter</summary><div className="grid sm:grid-cols-2 gap-2 mt-2"><input aria-label="Subject" className={field} value={newSubject} onChange={e=>NS(e.target.value)} placeholder="Subject"/><input aria-label="Chapter title" className={field} value={topic} onChange={e=>T(e.target.value)} placeholder="Chapter/topic"/></div><button className={btn} disabled={busy||!ready||!topic.trim()||!newSubject.trim()} onClick={async()=>{try{await add(mergeRows(rows,[{id:crypto.randomUUID(),grade,subject:newSubject,chapter:topic,topic,source:'Create an original educational lesson; verify against textbook before approving.'}]));T('');N('Topic added.');}catch(e){N(String(e));}}}>Add chapter</button></details>
    <div className="max-h-[30rem] overflow-auto space-y-4" aria-label="Lesson queue">
      {visible.length?subjects.filter(name=>subject==='All subjects'||name===subject).map(name=>{
        const group=visible.filter(r=>r.subject===name);
        return <details key={name} open className="rounded-xl border border-slate-600/50 bg-[#20243c] p-3">
          <summary className="cursor-pointer text-lg font-black text-cyan-200 uppercase">{name} <span className="text-sm font-normal normal-case text-slate-300">({group.length} topics)</span></summary>
          <div className="my-2 text-right"><button className="text-sm text-cyan-200 underline" disabled={busy} onClick={()=>C(old=>[...new Set([...old,...group.map(r=>r.id)])])}>Select all {name}</button></div>
          <div className="space-y-2">{[...new Set(group.map(row=>row.book||'Custom topics'))].map(book=><div key={book} className="space-y-2"><h4 className="text-sm font-bold text-violet-200 pt-2">{book}</h4>{group.filter(row=>(row.book||'Custom topics')===book).map(row=>{const d=drafts[row.id];return <div key={row.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#292e48] p-3"><label className="flex gap-2 items-start"><input type="checkbox" checked={chosen.includes(row.id)} disabled={busy} onChange={()=>toggle(row.id)}/><span>{row.topic}<small className="block text-slate-300">{d?.published?'Published':d?.approved?'Approved':d?.video?'Rendered':d?.story?(likelyFull(d.story)?'Full script candidate':'Short revision draft'):'Script needed'}</small></span></label><button className="text-cyan-200 underline" disabled={busy||!d} onClick={()=>view(row)}>Review</button></div>;})}</div>)}</div>
          <SubjectNotes grade={grade} subject={name}
            entries={classRows.filter(r=>r.subject===name&&drafts[r.id]).map(r=>({id:r.id,title:drafts[r.id].story.title,notes:notesFor(drafts[r.id].story)}))}
            missing={classRows.filter(r=>r.subject===name&&!drafts[r.id]).map(r=>r.topic)}/>
        </details>;
      }):<p className="text-slate-300">No topics match this filter. Clear search or change subject.</p>}
    </div>
    <label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={free} disabled={busy} onChange={e=>F(e.target.checked)}/> Optional: use the existing AI provider for missing scripts or AI voice only if you have confirmed free quota. Without this option, only existing scripts or the built-in full lesson render. Full lessons may need new content-specific scripts. No paid plan is activated.</label>
    <label className="block font-bold">Teacher voice<select className={field} value={voiceMode} disabled={busy} onChange={e=>{VM(e.target.value as VoiceMode);VP('');}}><option value="indic">Approved Hindi female (native, local)</option><option value="neural">Previous neural Hindi (legacy)</option><option value="basic">Basic synthetic Hindi (robotic, fallback)</option><option value="ai" disabled={!free}>Existing AI voice (requires free provider quota)</option></select></label>
    <p className="text-sm text-slate-300">Approved female voice uses the native Hindi model locally. First use for a new chapter downloads approximately 91 MB once; stored narration is reused. Beyond Earth narration is already prepared. No paid TTS.</p>
    <div className="flex flex-wrap gap-2"><button className={btn} disabled={busy||!ready||(voiceMode==='ai'&&!free)} onClick={async()=>{B(true);N('Preparing a short Hindi voice preview…');VP('');try{const bytes=await voiceBytes('नमस्ते बच्चों! आज हम भिन्न सीखेंगे। जब हम किसी पूरी चीज़ को बराबर भागों में बाँटते हैं, तब उसके प्रत्येक भाग को भिन्न कहते हैं।',N,token,voiceMode);VP(URL.createObjectURL(new Blob([bytes],{type:'audio/wav'})));N('Voice preview ready. Play it before rendering the entire lesson.');}catch(e){N(String(e));}finally{B(false);}}}>Preview Hindi voice</button></div>{voicePreview&&<audio controls src={voicePreview} className="w-full"/>}
    <label className="block font-bold">Rendering speed<select className={field} value={renderMode} disabled={busy} onChange={e=>RM(e.target.value as RenderMode)}><option value="fast">Fast export · recommended (Chrome / Edge)</option><option value="realtime">Compatibility mode · real-time recording</option></select></label>
    <p className="text-sm text-slate-300">Fast export encodes 720p video at 12 frames per second with improved visuals, without real-time recording. It keeps the full narration. Compatibility mode records smoother motion. Generation speed depends on your device; leave this tab open.</p>
    <div className="flex flex-wrap gap-2"><button className={btn} disabled={busy||!ready||!chosen.length} onClick={()=>void run('scripts')}>Prepare selected scripts</button><button className={btn} disabled={busy||!ready||!chosen.length} onClick={()=>void run('videos')}>Generate & render selected videos</button><button className={btn} disabled={!busy} onClick={()=>{stop.current=true;N('Pausing after current scene/request…');}}>Pause queue</button></div>
    <p role="status" aria-live="polite" className="text-cyan-100">{status}</p><canvas ref={canvas} width={1280} height={720} className="w-full rounded-xl bg-[#101827]" aria-label="Animated video preview"/>
    {current&&drafts[current.id]&&(()=>{const d=drafts[current.id],notes=notesFor(d.story);return <div className="space-y-3"><h3 className="font-bold text-xl">{d.story.title}</h3>{d.error&&<p className="text-yellow-200">{d.error}</p>}{preview&&<video controls className="w-full" src={preview}/>} {typeof d.durationSeconds==='number'&&<p className="text-sm text-cyan-200">Video duration: {durationLabel(d.durationSeconds)} {isFullDuration(d.durationSeconds)?' · Full 7–8 minute lesson':' · Outside full-lesson duration'}</p>}
      <details><summary>Review narration and chapter points ({d.story.scenes.length} scenes)</summary>{d.story.scenes.map((s,i)=><article key={i} className="p-2 border-b border-slate-600"><strong>{i+1}. {s.title}</strong><p>{s.points.join(' · ')}</p><p>{s.narration}</p></article>)}</details>
      <section className="rounded-xl border border-cyan-400/30 p-4 space-y-3">
        <h3 className="text-xl font-bold text-cyan-200">Lesson notes & practice</h3>
        <p>{notes.summary}</p>
        {notes.sections.map((section,i)=><article key={i} className="space-y-1"><h4 className="font-bold text-cyan-100">{section.title}</h4><p className="whitespace-pre-wrap text-slate-200">{section.body}</p></article>)}
        {notes.practice.length>0&&<details><summary className="font-bold">Practice questions & answers ({notes.practice.length})</summary>{notes.practice.map((q,i)=><article key={i} className="my-2"><p>{i+1}. {q.question}</p><p className="text-cyan-200">Answer: {q.answer}</p></article>)}</details>}
        <button className={btn} onClick={()=>download('NOVA-notes-'+current.grade+'-'+current.topic.replace(/[^\p{L}\p{N}-]+/gu,'-')+'.html',new Blob([notesHtml(current,d.story)],{type:'text/html;charset=utf-8'}))}>Download printable notes (PDF via Print)</button>
      </section>
      <label className="block rounded-xl border border-violet-400/40 p-3">Replace or upload your own lesson video (MP4 / WebM, up to 45 MiB)<input className="block max-w-full mt-2" type="file" accept="video/mp4,video/webm" disabled={busy||d.published} onChange={async e=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;if(!['video/mp4','video/webm'].includes(file.type)||file.size>45*1024*1024||!file.size){N('Choose a valid MP4 or WebM file up to 45 MiB.');return;}try{await save(current,{story:d.story,video:file});P(URL.createObjectURL(file));N('Uploaded locally. Review and approve before publishing.');}catch(err){N(String(err));}}}/></label>
      <div className="flex flex-wrap gap-2"><button className={btn} onClick={()=>download('NOVA-storyboard.json',new Blob([JSON.stringify({row:current,story:d.story},null,2)],{type:'application/json'}))}>Download storyboard</button>{d.video&&<>{!current.id.startsWith('nova-cinematic-demo-6-beyond-earth')&&<button className={btn} disabled={busy||!ready||d.published} onClick={()=>void run('videos',current,true)}>Re-render with selected voice</button>}<button className={btn} onClick={()=>download('NOVA-'+current.grade+'-'+current.topic.replace(/[^\p{L}\p{N}-]+/gu,'-')+(d.video!.type.includes('mp4')?'.mp4':'.webm'),d.video!)}>Download video</button><button className={btn} disabled={busy||d.approved} onClick={async()=>{try{await save(current,{...d,approved:true});N('Approved on this device. Ready to publish.');}catch(e){N(String(e));}}}>{d.approved?'Approved':'Approve reviewed video'}</button><button className={btn} disabled={busy||!d.approved||d.published} onClick={()=>void publish(current,d)}>{d.published?'Published':'Publish for students'}</button>{d.published&&<button className={btn} disabled={busy} onClick={()=>void unpublish(current,d)}>Unpublish</button>}</>}</div>
    </div>;})()}
    <a className="underline text-cyan-200" href="/video-academy">Open Student Video Academy</a>
    <details className="text-xs text-slate-300"><summary>Curriculum coverage and sources</summary><p>{scope}</p><a className="underline" href="https://ncert.nic.in/textbook.php" target="_blank" rel="noreferrer">NCERT textbooks</a> · <a className="underline" href="https://cbseacademic.nic.in/curriculum_2027.html" target="_blank" rel="noreferrer">CBSE 2026–27 curriculum</a></details>
    <p className="text-xs text-slate-300">Keep this tab open while generating. Compatibility mode also requires the tab to remain visible. Full export checks actual narration duration (7–8 minutes); short revision export is separate. Drafts/cache stay on this browser. Publishing needs the supplied founder-only database policies.</p>
  </section>;
}

