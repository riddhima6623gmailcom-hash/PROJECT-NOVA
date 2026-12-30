'use client';
import { useEffect,useRef,useState } from 'react';
import catalog from './bulk-catalog.json';
import { builtInRows,restoreRows,streamSubjects,scope } from './syllabus';
import { readyPack } from './lesson-packs';
import {likelyFull,isFullDuration,durationLabel,spokenWords,pendingReadyRows,LessonLengthError,type LessonLength} from './lesson-length';
import {prepareVisuals} from './space-visuals';
import {loadFilm} from './prebuilt-film';
import {readyFilms,originalScripts} from './starter-library';
import hinglishSpace from './hinglish-beyond-earth.json' with {type:'json'};
import { type Row,type Story,type Draft,type VoiceMode,type RenderMode,voiceBytes,mergeRows,validateStory,getLocal,readAllDrafts,putLocal,generateStory,drawScene,renderStory } from './bulk-engine';
import { notesFor,notesHtml,englishRevisionNotes } from './study-notes';
import SubjectNotes from './subject-notes';
import {generateVideoDraft,openVideoDraftSession,openProviderVideoSession,checkScriptProvider,pronounceableStory,videoPrompt,type VideoDraftSession} from './video-prompt';
import {subjectVideoRows,videoAlreadySaved,runSubjectVideoQueue,QueueBlocked,type QueueItem} from './subject-video-queue';
import {subjectIndex,subjectLabel} from '../components/syllabus-index';
import SyllabusBrowser from '../components/syllabus-browser';
const SPACE_ID='class6-Science-Beyond Earth';
const AH_REV='mithi-v2-ahana-class6-expanded-v2';
function newerPrepared(row:Row,d?:Draft){const film=readyFilms[row.id];return !!(d?.video&&!d.published&&film?.revision===AH_REV&&d.filmSha256!==film.sha256);}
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
  const [unpublishResult,UnpublishResult]=useState('');
  const [librarySubject,LS]=useState(''),[importNotes,IN]=useState(''),[importId,II]=useState('');
  const [subjectRunning,SubjectRunning]=useState(false),[queueItems,QueueItems]=useState<Record<string,QueueItem>>({}),[queueSummary,QueueSummary]=useState('');
  const queueCanvas=useRef<HTMLCanvasElement>(null);
  const production=useRef<HTMLDetailsElement>(null);
  const canvas=useRef<HTMLCanvasElement>(null),stop=useRef(false),running=useRef(false);
  const classRows=rows.filter(r=>r.grade===grade&&(grade<11||stream==='All streams'||streamSubjects(stream).includes(r.subject)));
  const subjects=[...new Set(classRows.map(r=>r.subject))].sort();
  const visible=classRows.filter(r=>(subject==='All subjects'||r.subject===subject)&&(!readyOnly||!!drafts[r.id])&&(!query||[r.topic,r.chapter,r.book,r.subject,r.id.startsWith('grammar-')?'grammar vyakaran vyakran व्याकरण વ્યાકરણ':''].join(' ').toLowerCase().includes(query.toLowerCase())));
  const readyForLength=(row:Row)=>{if(length==='full'&&readyFilms[row.id])return true;const d=drafts[row.id];const built=readyPack(row);return length==='revision'?!!d:!!(d&&likelyFull(d.story)||built&&likelyFull(built));};
  const available=visible.filter(readyForLength);
  const pending=pendingReadyRows(available,drafts);
  const finished=rows.filter(r=>r.grade===grade&&!!drafts[r.id]?.video).length;
  const subjectOptions=subjectIndex(rows,grade);
  const subjectRows=subjectVideoRows(rows,grade,librarySubject);
  const subjectPending=subjectRows.filter(row=>!videoAlreadySaved(drafts[row.id])||newerPrepared(row,drafts[row.id]));
  const savedInSubject=subjectRows.length-subjectPending.length;
  const queueTotal=Object.keys(queueItems).length;
  const queueCompleted=Object.values(queueItems).filter(item=>['saved','skipped','failed'].includes(item.stage)).length;
  function chooseGrade(next:number){G(next);LS('');S('All subjects');ST('All streams');Q('');C([]);U(null);P('');QueueItems({});QueueSummary('');}
  function chooseLibrarySubject(next:string){LS(next);U(null);P('');QueueItems({});QueueSummary('');}
  function reviewSubjectVideo(row:Row){
    view(row);document.getElementById('video-card-'+encodeURIComponent(row.id))?.scrollIntoView({behavior:'smooth',block:'start'});
  }
  useEffect(()=>{let live=true;async function restore(){try{
    const all=restoreRows(await getLocal<Row[]>('catalog')||[]);const record:Record<string,Draft>={};const saved=await readAllDrafts();
    for(const row of all){const stored=saved[rowKey(row)];if(stored){const seed=seeds[row.id]?.story;const legacy=seed&&stored.story.scenes.length===seed.scenes.length&&stored.story.scenes.every((scene,i)=>scene.title===seed.scenes[i].title)&&!stored.story.scenes.some(scene=>/[\u0900-\u097f]/.test(scene.narration));record[row.id]=legacy?{...stored,story:validateStory(seed)}:stored;if(legacy)await putLocal(rowKey(row),record[row.id]);}else if(seeds[row.id])record[row.id]={story:validateStory(seeds[row.id].story)};else {const local=originalScripts[row.id]||readyPack(row);if(local)record[row.id]={story:validateStory(local)};}}
    if(live){setRows(all);D(record);}
  }catch(e){if(live)N('Local storage unavailable: '+String(e));}finally{if(live)R(true);}}void restore();return()=>{live=false;stop.current=true;};},[]);
  useEffect(()=>{return()=>{if(preview)URL.revokeObjectURL(preview);};},[preview]);
  useEffect(()=>()=>{if(voicePreview)URL.revokeObjectURL(voicePreview);},[voicePreview]);
  async function save(row:Row,draft:Draft){await putLocal(rowKey(row),draft);D(old=>({...old,[row.id]:draft}));}
  async function add(next:Row[]){await putLocal('catalog',next);setRows(next);}
  function view(row:Row){U(row);const draft=drafts[row.id];P(draft?.video?URL.createObjectURL(draft.video):'');if(draft?.story&&canvas.current){drawScene(canvas.current,row,draft.story,0,0);void prepareVisuals(draft.story).then(()=>{if(canvas.current)drawScene(canvas.current,row,draft.story,0,0);}).catch(()=>{});}}
  function toggle(id:string){C(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);}
  async function openCompleted(row:Row){
    const film=readyFilms[row.id],story=originalScripts[row.id]||readyPack(row);
    if(!film||!story||running.current||busy)return;
    const existing=drafts[row.id];
    if(existing?.video&&(existing.filmSha256===film.sha256||row.id===SPACE_ID&&film.revision!==AH_REV&&existing.voiceRevision==='hinglish-v3')&&existing.voiceMode==='indic'){view(row);return;}
    if(existing?.published){view(row);N('Published lesson preserved. Unpublish in production catalog before replacing. You can still download the completed MP4.');return;}
    if(existing?.video&&!window.confirm('Open new full-length version? Previous local video will be retained as a backup.'))return;
    U(row);running.current=true;stop.current=false;B(true);P('');
    try{
      const video=await loadFilm(film,N,()=>stop.current);
      if(existing?.video)await putLocal('backup:'+row.id+':'+Date.now(),existing);
      await save(row,{story,video,voiceMode:'indic',durationSeconds:film.durationSeconds,filmSha256:film.sha256});
      P(URL.createObjectURL(video));N('Ready to watch · '+durationLabel(film.durationSeconds)+'. Review before publishing.');
    }catch(e){N(String(e));}finally{B(false);running.current=false;}
  }
  async function run(mode:'scripts'|'videos',only?:Row,replace=false,settings?:{length:LessonLength;voice:VoiceMode;render:RenderMode}){
    const desiredLength=settings?.length??length,desiredVoice=settings?.voice??voiceMode,desiredRender=settings?.render??renderMode;
    if(running.current||!ready)return;
    const selected=only?[only]:visible.filter(r=>chosen.includes(r.id));if(!selected.length){N('Select at least one lesson.');return;}
    if(!free&&mode==='videos'&&desiredVoice==='ai'){N('Choose a free local teacher voice first.');return;}
    const eligible=free?selected:selected.filter(row=>{if(desiredLength==='full'&&readyFilms[row.id])return true;const d=drafts[row.id],local=readyPack(row);return desiredLength==='revision'?!!d||!!local:!!(d&&likelyFull(d.story)||local&&likelyFull(local));});const skipped=selected.length-eligible.length;const work=mode==='videos'&&!replace?eligible.filter(row=>!drafts[row.id]?.video||(!drafts[row.id]?.published&&desiredLength==='full'&&desiredVoice==='indic'&&!!readyFilms[row.id]&&drafts[row.id]?.filmSha256!==readyFilms[row.id].sha256&&!(row.id===SPACE_ID&&drafts[row.id]?.voiceRevision==='hinglish-v3'))):eligible;
    if(!work.length&&eligible.length){N('All selected videos are already saved. Use Review to watch or download them.');return;}
    if(!work.length){N('No ready scripts of the selected duration. Open a completed movie, choose short revision, or use the existing provider only if its free quota is confirmed.');return;}
    running.current=true;stop.current=false;B(true);let ctx:AudioContext|undefined;let durationFailures=0;
    try {
      if(mode==='videos'){ctx=new AudioContext();await ctx.resume();}
      for(let i=0;i<work.length;i++){
        if(stop.current)break;const row=work[i];U(row);P('');N('Lesson '+(i+1)+' / '+work.length+' · '+row.topic);
        const old=await getLocal<Draft>(rowKey(row))||drafts[row.id];
        let draft=old;
        const spaceUpgrade=mode==='videos'&&replace&&row.id===SPACE_ID&&desiredLength==='full'&&desiredVoice==='indic';
        if(spaceUpgrade){if(old?.published){N('Published lesson preserved. Unpublish before replacing.');continue;}draft={story:validateStory(hinglishSpace)};if(old?.video)await putLocal('backup:'+row.id+':'+Date.now(),old);}
        if(!spaceUpgrade&&mode==='videos'&&desiredLength==='full'&&readyFilms[row.id]&&desiredVoice==='indic'){
          const film=readyFilms[row.id];const story=originalScripts[row.id]||readyPack(row);
          if(!story)throw Error('Missing completed film notes.');
          if(old?.published){view(row);N('Published video preserved. Unpublish before replacing.');continue;}
          const video=await loadFilm(film,N,()=>stop.current);
          if(old?.video)await putLocal('backup:'+row.id+':'+Date.now(),old);
          await save(row,{story,video,voiceMode:'indic',durationSeconds:film.durationSeconds,filmSha256:film.sha256});P(URL.createObjectURL(video));continue;
        }
        if(old?.video&&mode==='scripts'){N('Kept existing saved video and script.');continue;}
        const mismatch=old?.measuredNarrationSeconds;
        const upgrade=desiredLength==='full'&&(!old||!likelyFull(old.story)||!!mismatch&&free);
        if(!spaceUpgrade&&(!draft||upgrade)){
          const local=readyPack(row);
          if(local&&(desiredLength==='revision'||likelyFull(local)))draft={story:validateStory(local)};
          else if(free)draft={story:await generateStory(row,token,desiredLength,mismatch&&old?spokenWords(old.story)*450/mismatch:undefined)};
          else {N('Skipped '+row.topic+' — full script needed.');continue;}
          // Preserve a prior rendered/published/approved draft until a replacement succeeds.
          if(!old?.video)await save(row,draft);
        }
        if(!draft){N('Missing lesson draft.');continue;}
        if(stop.current)break;
        if(canvas.current)drawScene(canvas.current,row,draft.story,0,0);
        if(mode==='videos'&&(!draft.video||replace)){
          try{const {video,durationSeconds}=await renderStory(canvas.current!,row,draft.story,ctx!,message=>N('Video '+(i+1)+' / '+work.length+' · '+row.topic+' · '+message),()=>stop.current,token,desiredVoice,desiredRender,desiredLength);
            draft={story:draft.story,video,voiceMode:desiredVoice,durationSeconds,...(spaceUpgrade?{voiceRevision:'hinglish-v3'}:{})};await save(row,draft);
          }catch(e){const message=e instanceof Error?e.message:String(e);await save(row,{...(old?.video?old:draft),error:message,...(e instanceof LessonLengthError?{measuredNarrationSeconds:e.seconds}:{})});if(e instanceof LessonLengthError){durationFailures++;continue;}throw e;}
        }
        if(draft.video)P(URL.createObjectURL(draft.video));
      }
      N(stop.current?'Queue paused. Completed lessons and audio are saved.':'Selected queue complete. '+(skipped?skipped+' lessons still need scripts; no AI calls were made for them. ':'')+(durationFailures?durationFailures+' lessons need a revised 7–8 minute script. Enable existing free quota only if confirmed, then retry. ':'')+'Review videos before approving.');
    }catch(e){N('Queue stopped: '+(e instanceof Error?e.message:String(e))+' Saved drafts are retained.');}
    finally{if(ctx && ctx.state!=='closed')await ctx.close().catch(()=>{});B(false);running.current=false;}
  }
  async function startChapter(row:Row){
    if(busy||running.current||!ready)return;
    if(drafts[row.id]?.video){view(row);return;}
    if(readyFilms[row.id]){await openCompleted(row);return;}
    U(row);P('');running.current=true;stop.current=false;B(true);
    if(production.current)production.current.open=true;
    let ctx:AudioContext|undefined;
    try{
      if(!canvas.current)throw Error('Video renderer is not mounted.');
      ctx=new AudioContext();await ctx.resume();
      let story:Story|undefined;
      const old=drafts[row.id]?.story||originalScripts[row.id]||readyPack(row);
      if(old&&likelyFull(old)){try{story=pronounceableStory(old);}catch{/* Generate a new, pronounceable script instead. */}}
      if(!story){N('Preparing original chapter script on this device (free model; first download can be 1–2 GB).');story=await generateVideoDraft(row,N,()=>stop.current);}
      if(stop.current)throw Error('Generation stopped.');
      await save(row,{story});
      const {video,durationSeconds}=await renderStory(canvas.current,row,story,ctx,N,()=>stop.current,token,'indic',renderMode,'revision');
      await save(row,{story,video,voiceMode:'indic',durationSeconds});
      P(URL.createObjectURL(video));N('Video ready · '+durationLabel(durationSeconds)+'. Watch the entire video, review pronunciation and chapter coverage before approval.');
    }catch(e){N('Generation stopped: '+(e instanceof Error?e.message:String(e))+' You may retry or upload a completed video with notes.');}
    finally{if(ctx&&ctx.state!=='closed')await ctx.close().catch(()=>{});running.current=false;B(false);}
  }
  async function startSubjectVideos(preparedOnly=false){
    if(busy||running.current||!ready||!librarySubject)return;
    // Save existing complete films before initializing the device model for missing scripts.
    const work=subjectVideoRows(rows,grade,librarySubject).filter(row=>!videoAlreadySaved(drafts[row.id])||newerPrepared(row,drafts[row.id])).filter(row=>!preparedOnly||!!readyFilms[row.id]).sort((a,b)=>Number(!!readyFilms[b.id])-Number(!!readyFilms[a.id]));
    if(!work.length){QueueSummary(preparedOnly?'No more prepared videos are available yet. Saved videos are ready for review.':'All videos for this subject are already saved. Review and publish them below.');return;}
    const board=queueCanvas.current;
    if(!board){QueueSummary('Video renderer is not ready. Reload the page and try again.');return;}
    running.current=true;stop.current=false;B(true);SubjectRunning(true);U(null);P('');QueueSummary('');
    QueueItems(Object.fromEntries(work.map(row=>[row.id,{id:row.id,stage:'waiting' as const}])));
    let ctx:AudioContext|undefined,session:VideoDraftSession|undefined,mode:RenderMode|undefined;
    let progressPrefix='',providerChecked=false;
    const stopped=()=>stop.current;
    const note=(message:string)=>N(progressPrefix+message);
    // Create the audio context during the Start click rather than later in a background operation.
    try{if(typeof AudioContext!=='undefined'){ctx=new AudioContext();await ctx.resume();}
      const result=await runSubjectVideoQueue(work,{stopped,update:item=>QueueItems(old=>({...old,[item.id]:item})),
        process:async(row,index,total)=>{
          progressPrefix='Video '+(index+1)+' / '+total+' · '+row.topic+' · ';
          note('Checking saved content…');
          U(row);P('');
          const latest=await getLocal<Draft>(rowKey(row))||drafts[row.id];
          if(videoAlreadySaved(latest)&&!newerPrepared(row,latest)){if(latest)D(old=>({...old,[row.id]:latest}));return 'skipped';}
          const film=readyFilms[row.id],prepared=originalScripts[row.id]||readyPack(row);
          if(film&&prepared){
            try{const video=await loadFilm(film,note,stopped);
              if(stopped())throw Error('Queue paused.');
              if(latest?.video)await putLocal('backup:'+row.id+':'+Date.now(),latest);
              await save(row,{story:prepared,video,voiceMode:'indic',durationSeconds:film.durationSeconds,filmSha256:film.sha256});P(URL.createObjectURL(video));return 'saved';
            }catch(e){if(stopped()||preparedOnly||newerPrepared(row,latest))throw e;note('Prepared film unavailable; generating from its lesson instead.');}
          }
          if(stopped())throw Error('Queue paused.');
          if(preparedOnly)throw Error('Prepared video could not be loaded. No AI requests were sent.');
          if(!ctx)throw new QueueBlocked('Audio rendering needs an updated desktop Chrome or Edge browser.');
          if(!mode){const {fastSupport}=await import('./fast-render');
            if(await fastSupport(board.width,board.height))mode='fast';
            else if(typeof MediaRecorder!=='undefined'&&typeof board.captureStream==='function')mode='realtime';
            else throw new QueueBlocked('Video rendering is not supported on this device. Open desktop Chrome or Edge.');
            note(mode==='fast'?'Fast video export selected automatically.':'Compatibility recording selected; keep this tab visible.');
          }
          let story:Story|undefined;
          const candidates=[latest?.story,prepared].filter((s):s is Story=>!!s);
          for(const candidate of candidates){
            if(!likelyFull(candidate)&&!(candidate.scenes.length>=12&&candidate.scenes.every(scene=>scene.visual?.startsWith('overview:'))))continue;
            try{story=pronounceableStory(candidate);break;}catch{/* Try the next prepared story or local AI. */}
          }
          if(!story){
            if(free){
              // Opt-in only: the existing server provider may have usage charges if its quota is not free.
              note('Writing chapter script with your confirmed free provider quota…');
              try{if(!providerChecked){await checkScriptProvider(token);providerChecked=true;}story=await generateVideoDraft(row,note,stopped,openProviderVideoSession(row,token));}
              catch(e){throw new QueueBlocked('Script provider could not finish. '+String(e)+' No further provider requests were sent. Check the error above before retrying.');}
            }else{
              if(!session){
                note('Preparing free local AI model. First download can be 1–2 GB.');
                try{session=await openVideoDraftSession(note);}catch(e){throw new QueueBlocked('Local AI could not start. '+(e instanceof Error?e.message:String(e))+' Prepared films remain saved. You can use the optional script provider only if its free quota is confirmed, or import a finished video.');}
              }
              if(stopped())throw Error('Queue paused.');
              story=await generateVideoDraft(row,note,stopped,session);
            }
          }
          if(stopped())throw Error('Queue paused.');
          // Persist the script before rendering so a paused or failed export can resume.
          await save(row,{story});
          let output:{video:Blob;durationSeconds:number};
          try{output=await renderStory(board,row,story,ctx,note,stopped,token,'indic',mode,'revision');}
          catch(e){if(stopped())throw e;if(mode==='fast'&&String(e).includes('Fast export failed')&&typeof MediaRecorder!=='undefined'&&typeof board.captureStream==='function'){
            mode='realtime';note('Fast export failed; switching to compatibility recording. Keep this tab visible.');
            output=await renderStory(board,row,story,ctx,note,stopped,token,'indic',mode,'revision');
          }else throw e;}
          if(!output.video.size)throw Error('Video export is empty.');
          await save(row,{story,video:output.video,voiceMode:'indic',durationSeconds:output.durationSeconds});
          P(URL.createObjectURL(output.video));note('Video saved · '+durationLabel(output.durationSeconds));
          return 'saved';
        }});
      const summary=(result.paused?'Queue paused. ':result.blocked?'Queue stopped to avoid repeated failures. ':'Subject queue finished. ')+result.saved+' newly saved · '+result.skipped+' already saved · '+result.failed+' failed · '+result.remaining+' still waiting. '+(result.blocked?result.blocked+' ':'')+'Review saved videos before publishing. '+(preparedOnly?'Only prepared films were requested.':'Select Generate again to retry unfinished chapters.');
      QueueSummary(summary);N(summary);
    }catch(e){const message='Queue stopped: '+(e instanceof Error?e.message:String(e));QueueSummary(message);N(message);}
    finally{
      try{session?.destroy();}catch{}
      if(ctx&&ctx.state!=='closed')await ctx.close().catch(()=>{});
      running.current=false;B(false);SubjectRunning(false);
    }
  }
  async function importVideo(row:Row,file:File){
    if(busy||drafts[row.id]?.published)return;
    if(!['video/mp4','video/webm'].includes(file.type)||!file.size||file.size>45*1024*1024){N('Choose a valid MP4 or WebM up to 45 MiB.');return;}
    const earlier=drafts[row.id]?.story||originalScripts[row.id]||readyPack(row);
    const notes=importNotes.trim();
    if(!earlier&&!notes){N('Add chapter notes before importing a video.');return;}
    const story=notes?validateStory({title:row.topic,scenes:[{title:row.topic,points:[notes.slice(0,200)],narration:'यह इस वीडियो के रिव्यू नोट्स हैं।'}],study:{summary:row.topic,sections:[{title:'Chapter notes',body:notes}],practice:[]}}):earlier!;
    B(true);try{
      const link=URL.createObjectURL(file);
      try{await new Promise<void>((resolve,reject)=>{const media=document.createElement('video');const timer=setTimeout(()=>{media.removeAttribute('src');reject(Error('Could not read video metadata.'));},12000);media.onloadedmetadata=()=>{clearTimeout(timer);resolve();};media.onerror=()=>{clearTimeout(timer);reject(Error('Video cannot be played in this browser.'));};media.preload='metadata';media.src=link;});}finally{URL.revokeObjectURL(link);}
      if(drafts[row.id]?.video)await putLocal('backup:'+row.id+':'+Date.now(),drafts[row.id]);
      await save(row,{story,video:file});U(row);P(URL.createObjectURL(file));N('Video imported locally. Review and approve before publishing.');II('');IN('');
    }catch(e){N(String(e));}finally{B(false);}
  }
  async function publish(row:Row,draft:Draft){
    if(!draft.approved||!draft.video||busy)return;
    if(newerPrepared(row,draft)){N('A new voice or longer version is ready. Watch & review it before publishing.');return;}
    B(true);N('Publishing approved video…');
    const path=encodeURIComponent(row.id).replace(/%/g,'_').slice(0,150)+'-'+crypto.randomUUID()+ (draft.video.type.includes('mp4')?'.mp4':'.webm');
    try{
      if(draft.video.size>45*1024*1024)throw Error('Video exceeds 45 MB free-tier upload limit. Download it instead.');
      const headers=auth(token);const existing=await fetch(api+'/rest/v1/nova_published_videos?lesson_id=eq.'+encodeURIComponent(row.id)+'&select=lesson_id',{headers});if(!existing.ok)throw Error('Could not check existing publication. Try again.');if((await existing.json()).length)throw Error('A video for this chapter is already published. Existing student video was preserved.');const upload=await fetch(api+'/storage/v1/object/nova-approved-videos/'+path,{method:'POST',headers:{...headers,'Content-Type':draft.video.type||'video/webm'},body:draft.video});
      if(!upload.ok)throw Error('Publishing storage unavailable or not configured. Existing draft retained.');
      const data={lesson_id:row.id,grade:row.grade,subject:row.subject,chapter:row.chapter,title:draft.story.title,object_path:path,study_notes:notesFor(draft.story)};
      const p=await fetch(api+'/rest/v1/nova_published_videos?on_conflict=lesson_id',{method:'POST',headers:{...headers,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(data)});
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
  async function unpublishClass6EnglishScience(){
    if(busy||!ready||!window.confirm('Unpublish ALL currently published Class 6 English and Science lessons? The listings will be removed from the student page. Video files and a local backup of listing metadata will be retained. Other classes and subjects will not be touched.'))return;
    B(true);UnpublishResult('Checking the published library…');
    try{
      const headers=auth(token);
      const endpoint=api+'/rest/v1/nova_published_videos?grade=eq.6&subject=in.(English,Science)';
      const lookup=await fetch(endpoint+'&select=*',{headers});
      if(!lookup.ok)throw Error('Could not read the published library. Sign in again with your authorized founder account.');
      const records=await lookup.json() as {lesson_id:string;object_path:string}[];
      if(!Array.isArray(records))throw Error('Invalid library response.');
      // Retain the full listing metadata and every existing media object; no storage delete.
      if(records.length)await putLocal('unpublished-library:class6-en-sci:'+Date.now(),records);
      if(records.length){
        const result=await fetch(endpoint,{method:'DELETE',headers:{...headers,Prefer:'return=representation'}});
        if(!result.ok)throw Error('Unpublish request denied. No video files were deleted.');
        const removed=await result.json() as {lesson_id:string}[];
        if(!Array.isArray(removed)||removed.length!==records.length)throw Error('Some listings may remain. Refresh and retry; backups are preserved.');
      }
      const verify=await fetch(endpoint+'&select=lesson_id',{headers});
      if(!verify.ok||((await verify.json()) as unknown[]).length!==0)throw Error('Could not confirm all target listings were removed.');
      for(const row of rows.filter(r=>r.grade===6&&['English','Science'].includes(r.subject))){
        const local=await getLocal<Draft>(rowKey(row))||drafts[row.id];
        if(local?.published||local?.approved){
          await putLocal('backup:'+row.id+':'+Date.now(),local);
          await save(row,{...local,published:false,approved:false});
        }
      }
      UnpublishResult(records.length+' Class 6 English/Science listings unpublished. Old video files retained; new versions can be reviewed and published.');
      N('Student library updated. Other subjects and grades unchanged.');
    }catch(e){UnpublishResult(String(e));N(String(e));}finally{B(false);}
  }
  return <section className="rounded-2xl border border-cyan-400/40 bg-[#171a32] p-4 space-y-4">
    <h2 className="text-2xl font-bold text-cyan-200">NOVA Founder Video Studio</h2>
    <div className="rounded-xl border border-violet-400/40 bg-[#211638] p-4 space-y-2"><h3 className="font-bold">Class 6 · Improved voice & full Maths</h3><p className="text-sm text-slate-300">{rows.filter(r=>r.grade===6&&readyFilms[r.id]?.revision===AH_REV).length} / 58 upgraded videos ready. Use Save ready videos or Watch &amp; review; previous drafts are retained as backups.</p><button type="button" className={btn} disabled={busy||!ready} onClick={()=>void unpublishClass6EnglishScience()}>Unpublish Class 6 English &amp; Science</button>{unpublishResult&&<p role="status" className="text-sm text-cyan-200">{unpublishResult}</p>}</div>
    <p>Classes 1–12 · {rows.length} catalog entries · {Object.keys(drafts).length} ready scripts on this device.</p>
    <p className="text-sm text-slate-300">NCERT/CBSE 2026–27 core books and common senior electives, plus NOVA enrichment. Check prescribed books/electives before approval. Start creates an original narrated video on this device. Aim for about 10 minutes; actual runtime is shown after rendering. Verify the chapter against the textbook before publishing. The first local-model download may require 1–2 GB and a compatible desktop browser.</p>
    <section aria-label="Subject video generator" className="rounded-3xl border border-violet-300/40 bg-gradient-to-br from-[#30215e] via-[#221c45] to-[#173549] p-5 sm:p-6 space-y-4 shadow-xl">
      <div className="flex items-start gap-3"><span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-300 text-[#25154c] text-xl">▶</span><div><h3 className="text-2xl font-black text-white">Video Overview</h3><p className="mt-1 text-sm text-violet-100">Choose your class and subject. NOVA creates one narrated visual lesson for each pending syllabus topic.</p></div></div>
      <div className="grid sm:grid-cols-2 gap-3">
        <label className="block font-bold text-violet-100">Class<select aria-label="Video overview class" className={field+' mt-1'} value={grade} disabled={busy} onChange={e=>chooseGrade(Number(e.target.value))}>{Array.from({length:12},(_,i)=><option key={i+1} value={i+1}>Class {i+1}</option>)}</select></label>
        <label className="block font-bold text-violet-100">Subject<select aria-label="Video overview subject" className={field+' mt-1'} value={librarySubject} disabled={busy} onChange={e=>chooseLibrarySubject(e.target.value)}><option value="">Choose subject</option>{subjectOptions.map(option=><option key={option.name} value={option.name}>{subjectLabel(option.name)}</option>)}</select></label>
      </div>
      {librarySubject&&<div className="grid grid-cols-3 gap-2 rounded-2xl bg-[#110e29]/60 p-3 text-center"><div><p className="text-2xl font-black">{subjectRows.length}</p><p className="text-xs text-violet-200">Topics</p></div><div><p className="text-2xl font-black text-emerald-200">{savedInSubject}</p><p className="text-xs text-violet-200">Saved</p></div><div><p className="text-2xl font-black text-amber-100">{subjectPending.length}</p><p className="text-xs text-violet-200">Pending</p></div></div>}
      <button type="button" className="w-full rounded-xl bg-violet-300 px-4 py-3 text-lg font-black text-[#21133f] hover:bg-violet-200 disabled:opacity-50" disabled={busy||!ready||!librarySubject||!subjectPending.length} onClick={()=>void startSubjectVideos()}>{subjectRunning?'Generating videos…':librarySubject&&subjectPending.length===0?'All subject videos saved':'✦ Generate '+(librarySubject?'subject videos':'videos')}</button>
      {librarySubject&&<button type="button" className="w-full rounded-xl bg-emerald-700 px-4 py-3 text-lg font-bold text-white disabled:opacity-50" disabled={busy||!ready||!subjectPending.some(row=>!!readyFilms[row.id])} onClick={()=>void startSubjectVideos(true)}>Save ready videos ({subjectPending.filter(row=>!!readyFilms[row.id]).length}) · no AI download</button>}
      <p className="text-xs text-violet-100">Hinglish voiceover · visual explanations · examples · notes &amp; practice. Aim: about 10 minutes per topic; actual duration is shown. Free local generation; initial model download can be 1–2 GB. Keep this tab open. Prepared films are saved first. Review before publishing.</p>
      <label className="flex items-start gap-2 text-xs text-violet-100"><input type="checkbox" checked={free} disabled={busy} onChange={e=>F(e.target.checked)}/> Use existing Gemini script provider instead of the browser model for missing scripts, only if its free quota is confirmed. A new chapter uses four short script requests (occasionally more for format correction); voice and video render locally. No paid plan is enabled by NOVA.</label>
      {subjectRunning&&<div className="space-y-2"><p className="text-sm text-emerald-100" role="status" aria-live="polite">{status}</p><progress className="w-full h-2 accent-violet-300" max={queueTotal||1} value={queueCompleted} aria-label="Subject video queue progress"/><p className="text-sm text-violet-200">{queueCompleted} of {queueTotal} queue items processed</p><button className="rounded-xl border border-violet-300/50 px-4 py-2 font-bold" onClick={()=>{stop.current=true;N('Pausing after current operation…');}}>Pause queue</button></div>}
      <canvas ref={queueCanvas} width={1280} height={720} className={subjectRunning?'block w-full rounded-xl bg-[#101827]':'hidden'} aria-label="Generating video overview preview"/>
      {queueSummary&&<p className="rounded-xl bg-[#110e29]/60 p-3 text-sm text-violet-100" role="status">{queueSummary}</p>}
      {librarySubject&&<details open={subjectRunning||!!queueSummary}><summary className="cursor-pointer font-semibold">Chapter videos &amp; progress</summary><div className="mt-2 max-h-80 overflow-auto space-y-2">{subjectRows.map(row=>{const d=drafts[row.id],item=queueItems[row.id];const label=d?.published?'Published':newerPrepared(row,d)?'New version ready · review':d?.video?'Saved · review':item?.stage==='generating'?'Generating…':item?.stage==='failed'?'Needs retry':readyFilms[row.id]?'Prepared film · ready to save':'Pending';return <article key={row.id} className="rounded-xl bg-[#110e29]/60 px-3 py-3"><div className="flex flex-wrap items-center justify-between gap-2"><div className="min-w-0"><p className="font-bold break-words">{row.topic}</p><p className="text-xs text-violet-200">{label}{d?.durationSeconds!==undefined?' · '+durationLabel(d.durationSeconds):''}</p></div>{d?.video&&<button className="rounded-lg bg-violet-700 px-3 py-2 text-sm font-bold disabled:opacity-40" disabled={busy} onClick={()=>reviewSubjectVideo(row)}>Review video</button>}</div>{item?.detail&&<p className="mt-1 text-xs text-amber-200 break-words">{item.detail}</p>}</article>;})}</div></details>}
    </section>
    <section className="rounded-2xl border border-emerald-300/40 bg-[#142c36] p-4 space-y-3">
      <h3 className="text-xl font-bold text-emerald-200">Class-wise syllabus &amp; videos</h3>
      <p className="text-sm text-slate-200">Review generated videos, upload your own, or create an individual topic below.</p>
      <label className="block text-sm">Video export mode<select className={field} value={renderMode} disabled={busy} onChange={e=>RM(e.target.value as RenderMode)}><option value="fast">Fast export (recommended Chrome / Edge)</option><option value="realtime">Compatibility recording (keep tab visible)</option></select></label>
      <p className="text-sm text-emerald-100" role="status">{status}</p>
      <SyllabusBrowser rows={rows} grade={grade} subject={librarySubject} onSubject={chooseLibrarySubject} disabled={busy}
        isAvailable={row=>!!readyFilms[row.id]||!!drafts[row.id]?.video} availableLabel="videos ready"
        renderTopic={row=>{
          const film=readyFilms[row.id],d=drafts[row.id],story=d?.published?d.story:film?(originalScripts[row.id]||readyPack(row)||d?.story):(d?.story||originalScripts[row.id]||readyPack(row));
          const saved=!!d?.video,available=!!film||saved;
          return <div id={'video-card-'+encodeURIComponent(row.id)} className="space-y-2 scroll-mt-6">
            <p className={'text-sm '+(available?'text-emerald-200':'text-slate-300')}>{d?.published?'Published to NOVA':d?.approved&&saved?'Approved · ready to publish':film?'Video ready · '+durationLabel(film.durationSeconds)+' · Hindi female':saved?'Saved video ready':story?'Script & notes ready · video pending':'Video not prepared yet'}</p>
            <div className="flex flex-wrap gap-2">
              {available&&<button className={btn} disabled={busy||!ready} onClick={()=>film?void openCompleted(row):view(row)}>Watch &amp; review</button>}
              {film?<button className={btn} disabled={busy||!ready} onClick={async()=>{B(true);try{download('NOVA-'+row.grade+'-'+row.topic+'.mp4',await loadFilm(film,N));N('Download started.');}catch(e){N(String(e));}finally{B(false);}}}>Download MP4</button>:saved&&<button className={btn} disabled={busy} onClick={()=>download('NOVA-'+row.grade+'-'+row.topic+(d!.video!.type.includes('mp4')?'.mp4':'.webm'),d!.video!)}>Download video</button>}
              {story&&<button className="text-cyan-100 underline px-2 py-2" onClick={()=>download('NOVA-'+row.grade+'-'+row.topic+'-notes.html',new Blob([notesHtml(row,story)],{type:'text/html;charset=utf-8'}))}>Download notes</button>}
              {!available&&<button className={btn} disabled={busy||!ready} onClick={()=>void startChapter(row)}>▶ Start video</button>}
              <button className="text-cyan-100 underline px-2 py-2" disabled={busy} onClick={async()=>{try{await navigator.clipboard.writeText(videoPrompt(row));N('Chapter-specific prompt copied. You can use it in your own video tool.');}catch{N('Clipboard unavailable.');}}}>Copy video prompt</button>
              {!d?.published&&<button className="text-cyan-100 underline px-2 py-2" disabled={busy} onClick={()=>{II(importId===row.id?'':row.id);IN('');}}>Upload finished video</button>}
            </div>
            {importId===row.id&&<div className="space-y-2 rounded-xl border border-violet-400/30 p-3"><label className="block">Chapter notes{story?' (leave blank to use prepared notes)':' (required)'}<textarea className={field} rows={5} value={importNotes} disabled={busy} onChange={e=>IN(e.target.value)} placeholder="Key ideas, worked examples, revision answers…"/></label><label className="block">Finished video (MP4 / WebM, up to 45 MiB)<input type="file" className="block w-full" accept="video/mp4,video/webm" disabled={busy||(!story&&!importNotes.trim())} onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f)void importVideo(row,f);}}/></label></div>}
            {current?.id===row.id&&busy&&<div className="space-y-2"><p role="status">{status}</p><button className={btn} onClick={()=>{stop.current=true;N('Stopping after current operation…');}}>Stop generation</button></div>}
            {current?.id===row.id&&preview&&d?.video&&<div className="space-y-2 rounded-xl bg-[#101827] p-2">
              <h6 className="font-bold">{d.story.title}</h6>{d.durationSeconds!==undefined&&<p>Actual duration: {durationLabel(d.durationSeconds)}</p>}<video controls playsInline preload="metadata" className="w-full rounded-xl bg-black" src={preview}/>
              <p className="text-sm text-emerald-100" role="status">{status}</p>
              <div className="flex flex-wrap gap-2"><button className={btn} disabled={busy||d.approved} onClick={async()=>{try{await save(row,{...d,approved:true});N('Approved on this device.');}catch(e){N(String(e));}}}>{d.approved?'Approved':'Approve reviewed lesson'}</button>
                <button className={btn} disabled={busy||!d.approved||d.published} onClick={()=>void publish(row,d)}>{d.published?'Published to NOVA':'Publish to NOVA'}</button>
                {d.published&&<button className="text-sm text-cyan-200 underline" disabled={busy} onClick={()=>void unpublish(row,d)}>Unpublish</button>}
                <a className="text-cyan-100 underline self-center" href={'/live-classroom?grade='+row.grade+'&topic='+encodeURIComponent(row.id)}>Student classroom</a>
              </div>
            </div>}
          </div>;
        }}/>
    </section>
    <details ref={production} className="rounded-xl border border-slate-600 p-3 space-y-3"><summary className="cursor-pointer font-bold text-cyan-200 text-lg">Production catalog · create or upload more lessons</summary>
    <label className="block font-bold">Lesson length<select className={field} value={length} disabled={busy} onChange={e=>{L(e.target.value as LessonLength);C([]);}}><option value="full">Full lesson · 7–8 minutes (default)</option><option value="revision">Short concept revision · variable duration</option></select></label>
    <div className="grid sm:grid-cols-2 gap-2">
      <label>Class<select className={field} disabled={busy} value={grade} onChange={e=>chooseGrade(Number(e.target.value))}>{Array.from({length:12},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}</select></label>
      <label>Subject<select className={field} disabled={busy} value={subject} onChange={e=>{S(e.target.value);C([]);}}>{['All subjects',...subjects].map(x=><option key={x}>{x}</option>)}</select></label>
    </div>
    {grade>=11&&<label>Stream<select className={field} disabled={busy} value={stream} onChange={e=>{ST(e.target.value);S('All subjects');C([]);}}>{['All streams','Science','Commerce','Humanities','Common'].map(x=><option key={x}>{x}</option>)}</select></label>}
    <section className="rounded-xl border border-cyan-400/30 bg-[#20243c] p-3 space-y-2">
      <h3 className="font-bold text-cyan-200">Grammar / Vyakaran</h3>
      <p className="text-sm text-slate-300">Class {grade}: separate language grammar chapters. Catalog topics are not finished videos; use Watch &amp; review only where a completed MP4 is available.</p>
      <div className="grid sm:grid-cols-3 gap-2">{[['Hindi','हिंदी व्याकरण'],['Gujarati','ગુજરાતી વ્યાકરણ'],['Sanskrit','संस्कृत व्याकरण']].map(([lang,label])=><button key={lang} className={btn} disabled={busy} onClick={()=>{S(lang);ST('All streams');Q('Vyakaran');RO(false);C([]);}}>{label} <span className="block text-xs">({rows.filter(r=>r.id.startsWith('grammar-')&&r.grade===grade&&r.subject===lang).length} topics)</span></button>)}</div>
    </section>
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
          <div className="space-y-2">{[...new Set(group.map(row=>row.book||'Custom topics'))].map(book=><div key={book} className="space-y-2"><h4 className="text-sm font-bold text-violet-200 pt-2">{book}</h4>{group.filter(row=>(row.book||'Custom topics')===book).map(row=>{const d=drafts[row.id];return <div key={row.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#292e48] p-3"><label className="flex gap-2 items-start"><input type="checkbox" checked={chosen.includes(row.id)} disabled={busy} onChange={()=>toggle(row.id)}/><span>{row.topic}<small className="block text-slate-300">{d?.published?'Published':d?.approved?'Approved':d?.video?'Rendered':readyFilms[row.id]?'Full MP4 ready':originalScripts[row.id]?(row.id.startsWith('grammar-')?'Grammar script & notes ready':'Original guided lesson prepared'):d?.story?(likelyFull(d.story)?'Full script candidate':'Short revision draft'):'Script needed'}</small></span></label><button className="text-cyan-200 underline" disabled={busy||!d} onClick={()=>readyFilms[row.id]?void openCompleted(row):view(row)}>Review</button></div>;})}</div>)}</div>
          <SubjectNotes grade={grade} subject={name}
            entries={classRows.filter(r=>r.subject===name&&(drafts[r.id]||englishRevisionNotes(r))).map(r=>({id:r.id,title:r.topic,notes:englishRevisionNotes(r)??notesFor(drafts[r.id].story)}))}
            missing={classRows.filter(r=>r.subject===name&&!drafts[r.id]&&!englishRevisionNotes(r)).map(r=>r.topic)}/>
        </details>;
      }):<p className="text-slate-300">No topics match this filter. Clear search or change subject.</p>}
    </div>
    <label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={free} disabled={busy} onChange={e=>F(e.target.checked)}/> Optional: use the existing AI provider for missing scripts or AI voice only if you have confirmed free quota. Without this option, only existing scripts or the built-in full lesson render. Full lessons may need new content-specific scripts. No paid plan is activated.</label>
    <label className="block font-bold">Teacher voice<select className={field} value={voiceMode} disabled={busy} onChange={e=>{VM(e.target.value as VoiceMode);VP('');}}><option value="indic">Hinglish female teacher (local)</option><option value="ai" disabled={!free}>Existing AI voice (requires free provider quota)</option></select></label>
    <p className="text-sm text-slate-300">Hinglish female voice uses the native Hindi model locally, with punctuation-aware pauses and audio level balancing. First use for a new chapter downloads approximately 91 MB once; stored narration is reused. Beyond Earth narration is already prepared. No paid TTS.</p>
    <div className="flex flex-wrap gap-2"><button className={btn} disabled={busy||!ready||(voiceMode==='ai'&&!free)} onClick={async()=>{B(true);N('Preparing a short Hindi voice preview…');VP('');try{const bytes=await voiceBytes('हेलो! आज हम फ्रैक्शन्स सीखेंगे। सोचो, तुम्हारे पास एक पिज्जा है। तुम उसे चार बराबर हिस्सों में काटते हो। अगर तुम एक हिस्सा लेते हो, तो कितना पिज्जा मिला? वन क्वार्टर। ईजी है ना? चलो, एक और एग्जाम्पल देखते हैं।',N,token,voiceMode);VP(URL.createObjectURL(new Blob([bytes],{type:'audio/wav'})));N('Voice preview ready. Play it before rendering the entire lesson.');}catch(e){N(String(e));}finally{B(false);}}}>Preview Hinglish voice</button></div>{voicePreview&&<audio controls src={voicePreview} className="w-full"/>}
    <label className="block font-bold">Rendering speed<select className={field} value={renderMode} disabled={busy} onChange={e=>RM(e.target.value as RenderMode)}><option value="fast">Fast export · recommended (Chrome / Edge)</option><option value="realtime">Compatibility mode · real-time recording</option></select></label>
    <p className="text-sm text-slate-300">Fast export encodes 720p video at 12 frames per second with improved visuals, without real-time recording. It keeps the full narration. Compatibility mode records smoother motion. Generation speed depends on your device; leave this tab open.</p>
    <div className="flex flex-wrap gap-2"><button className={btn} disabled={busy||!ready||!chosen.length} onClick={()=>void run('scripts')}>Prepare selected scripts</button><button className={btn} disabled={busy||!ready||!chosen.length} onClick={()=>void run('videos')}>Generate & render selected videos</button><button className={btn} disabled={!busy} onClick={()=>{stop.current=true;N('Pausing after current scene/request…');}}>Pause queue</button></div>
    <p role="status" aria-live="polite" className="text-cyan-100">{status}</p><canvas ref={canvas} width={1280} height={720} className="w-full rounded-xl bg-[#101827]" aria-label="Animated video preview"/>
    {current&&drafts[current.id]&&(()=>{const d=drafts[current.id],notes=notesFor(d.story);return <div className="space-y-3"><h3 className="font-bold text-xl">{d.story.title}</h3>{d.error&&<p className="text-yellow-200">{d.error}</p>}{preview&&<video controls className="w-full" src={preview}/>} {typeof d.durationSeconds==='number'&&<p className="text-sm text-cyan-200">Video duration: {durationLabel(d.durationSeconds)} {isFullDuration(d.durationSeconds)?' · Full 7–8 minute lesson':' · Review chapter coverage'}</p>}
      <details><summary>Review narration and chapter points ({d.story.scenes.length} scenes)</summary>{d.story.scenes.map((s,i)=><article key={i} className="p-2 border-b border-slate-600"><strong>{i+1}. {s.title}</strong><p>{s.points.join(' · ')}</p><p>{s.narration}</p></article>)}</details>
      <section className="rounded-xl border border-cyan-400/30 p-4 space-y-3">
        <h3 className="text-xl font-bold text-cyan-200">Lesson notes & practice</h3>
        <p>{notes.summary}</p>
        {notes.sections.map((section,i)=><article key={i} className="space-y-1"><h4 className="font-bold text-cyan-100">{section.title}</h4><p className="whitespace-pre-wrap text-slate-200">{section.body}</p></article>)}
        {notes.practice.length>0&&<details><summary className="font-bold">Practice questions & answers ({notes.practice.length})</summary>{notes.practice.map((q,i)=><article key={i} className="my-2"><p>{i+1}. {q.question}</p><p className="text-cyan-200">Answer: {q.answer}</p></article>)}</details>}
        <button className={btn} onClick={()=>download('NOVA-notes-'+current.grade+'-'+current.topic.replace(/[^\p{L}\p{N}-]+/gu,'-')+'.html',new Blob([notesHtml(current,d.story)],{type:'text/html;charset=utf-8'}))}>Download printable notes (PDF via Print)</button>
      </section>
      <label className="block rounded-xl border border-violet-400/40 p-3">Replace or upload your own lesson video (MP4 / WebM, up to 45 MiB)<input className="block max-w-full mt-2" type="file" accept="video/mp4,video/webm" disabled={busy||d.published} onChange={async e=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;if(!['video/mp4','video/webm'].includes(file.type)||file.size>45*1024*1024||!file.size){N('Choose a valid MP4 or WebM file up to 45 MiB.');return;}try{await save(current,{story:d.story,video:file});P(URL.createObjectURL(file));N('Uploaded locally. Review and approve before publishing.');}catch(err){N(String(err));}}}/></label>
      <div className="flex flex-wrap gap-2"><button className={btn} onClick={()=>download('NOVA-storyboard.json',new Blob([JSON.stringify({row:current,story:d.story},null,2)],{type:'application/json'}))}>Download storyboard</button>{d.video&&<>{!current.id.startsWith('nova-cinematic-demo-6-beyond-earth')&&<button className={btn} disabled={busy||!ready||d.published} onClick={()=>void run('videos',current,true,current.id===SPACE_ID?{length:'full',voice:'indic',render:renderMode}:undefined)}>{current.id===SPACE_ID?'Render Hinglish version':'Re-render with selected voice'}</button>}<button className={btn} onClick={()=>download('NOVA-'+current.grade+'-'+current.topic.replace(/[^\p{L}\p{N}-]+/gu,'-')+(d.video!.type.includes('mp4')?'.mp4':'.webm'),d.video!)}>Download video</button><button className={btn} disabled={busy||d.approved} onClick={async()=>{try{await save(current,{...d,approved:true});N('Approved on this device. Ready to publish.');}catch(e){N(String(e));}}}>{d.approved?'Approved':'Approve reviewed video'}</button><button className={btn} disabled={busy||!d.approved||d.published} onClick={()=>void publish(current,d)}>{d.published?'Published':'Publish for students'}</button>{d.published&&<button className={btn} disabled={busy} onClick={()=>void unpublish(current,d)}>Unpublish</button>}</>}</div>
    </div>;})()}
    </details>
    <a className="underline text-cyan-200" href="/video-academy">Open Student Video Academy</a>
    <details className="text-xs text-slate-300"><summary>Curriculum coverage and sources</summary><p>{scope}</p><a className="underline" href="https://ncert.nic.in/textbook.php" target="_blank" rel="noreferrer">NCERT textbooks</a> · <a className="underline" href="https://cbseacademic.nic.in/curriculum_2027.html" target="_blank" rel="noreferrer">CBSE 2026–27 curriculum</a></details>
    <p className="text-xs text-slate-300">Keep this tab open while generating. Compatibility mode also requires the tab to remain visible. Full export checks actual narration duration (7–8 minutes); short revision export is separate. Drafts/cache stay on this browser. Publishing needs the supplied founder-only database policies.</p>
  </section>;
}



