"use client";
import {useEffect,useMemo,useRef,useState} from "react";

type Lesson={grade:number;board:string;subject:string;chapter:string;topic:string;source:string;id:string};
type Scene={title:string;points:string[];narration:string;visual:string};
type Storyboard={title:string;scenes:Scene[]};
type Work={state:"draft"|"rendered"|"published";story:Storyboard;video?:Blob};
const subjectsByGrade=(grade:number)=>grade<=5?["Mathematics","English","Hindi","EVS","Science","Social Studies"]:grade<=10?["Mathematics","Science","English","Hindi","Social Science"]:["Mathematics","Physics","Chemistry","Biology","English","Hindi","History","Geography","Economics","Political Science","Accountancy","Business Studies","Computer Science"];
const keyOf=(x:Lesson)=>[x.board,x.grade,x.subject,x.chapter].join("::");
const defaultRows:Lesson[]=[{id:"class6-science-example",grade:6,board:"NCERT/CBSE",subject:"Science",chapter:"The Wonderful World of Science",topic:"What is Science?",source:"Curiosity, observation, asking questions, experiments, evidence and scientific thinking."}];
const storageKey="nova-founder-bulk-videos-1-12-v1";
const field="w-full rounded-xl border border-violet-400/40 bg-[#211638] p-3";
const btn="rounded-xl bg-violet-700 px-4 py-3 font-bold disabled:opacity-50";
function offlineDraft(l:Lesson):Storyboard {
 const concepts=l.source.split(/[,;\n]/).map(s=>s.trim()).filter(Boolean).slice(0,4);
 const items=concepts.length?concepts:[l.topic,"Simple explanation","Practice questions"];
 const headings=["आज का विषय","मुख्य अवधारणा","आसान उदाहरण","छोटा अभ्यास","दोहराएँ"];
 const scripts=[
 `नमस्ते! NOVA Academy में आपका स्वागत है। आज कक्षा ${l.grade} में हम ${l.topic} पढ़ेंगे।`,
 `आइए मुख्य बातें जानें। ${items.join("। ")}। इन विचारों को ध्यान से समझिए।`,
 `इस विषय का एक उदाहरण अपने घर या स्कूल के आसपास खोजिए। अपने शब्दों में समझाइए।`,
 `अब आपकी बारी! वीडियो रोककर इस अध्याय से संबंधित एक प्रश्न बनाइए और उसका उत्तर दीजिए।`,
 `आज हमने ${l.topic} का परिचय सीखा। अपने शिक्षक या किताब से सभी तथ्यों की पुष्टि जरूर कीजिए।`];
 return {title:l.chapter,scenes:headings.map((title,i)=>({title,points:i===0?[l.topic,...items.slice(0,2)]:i===3?["Think","Practice","Check"]:items,narration:scripts[i],visual:["intro","orbit","example","quiz","recap"][i]}))};
}
function draw(ctx:CanvasRenderingContext2D,l:Lesson,scene:Scene,index:number,total:number,progress:number){
 const w=1280,h=720;const gradient=ctx.createLinearGradient(0,0,w,h);gradient.addColorStop(0,"#0c123a");gradient.addColorStop(0.6,"#361365");gradient.addColorStop(1,"#0b4051");ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
 const t=performance.now()/1000;ctx.fillStyle="#d8b4fe";for(let i=0;i<28;i++){ctx.globalAlpha=.12+.18*Math.sin(t+i)**2;ctx.beginPath();ctx.arc((i*229+17)%w,(i*103+51)%h,2+(i%3),0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;
 ctx.fillStyle="#fde68a";ctx.font="bold 30px Arial";ctx.fillText("✦ NOVA ACADEMY",50,70);
 ctx.font="23px Arial";ctx.fillStyle="#ddd6fe";ctx.fillText(`Class ${l.grade} | ${l.subject} | ${index+1}/${total}`,50,116);
 ctx.font="bold 46px Arial";ctx.fillStyle="#ffffff";ctx.fillText(scene.title.slice(0,42),53,210);
 scene.points.slice(0,4).forEach((p,i)=>{const fade=Math.min(1,Math.max(0,(progress*8-i)/2));ctx.globalAlpha=fade;const y=277+i*83;ctx.fillStyle="#39226d";ctx.beginPath();ctx.roundRect(52,y,760,66,17);ctx.fill();ctx.fillStyle="#f5f3ff";ctx.font="26px Arial";ctx.fillText(p.slice(0,54),75,y+43)});ctx.globalAlpha=1;
 ctx.save();ctx.translate(1055,382);for(let i=0;i<3;i++){ctx.save();ctx.rotate(t*(i%2?-.25:.3)+i*.9);ctx.strokeStyle=["#22d3ee","#f9a8d4","#fde68a"][i];ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(0,0,170-i*28,70+i*16,0,0,Math.PI*2);ctx.stroke();ctx.restore()}ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(0,0,55,0,Math.PI*2);ctx.fill();ctx.fillStyle="#6d28d9";ctx.textAlign="center";ctx.font="bold 44px Arial";ctx.fillText("N",0,16);ctx.restore();ctx.textAlign="left";
 ctx.fillStyle="#e2e8f0";ctx.font="20px Arial";ctx.fillText("Founded by Riddhima Joshi",53,665);ctx.fillStyle="#4c1d95";ctx.fillRect(0,703,w,17);ctx.fillStyle="#facc15";ctx.fillRect(0,703,w*((index+progress)/total),17);
}
async function renderLesson(l:Lesson,story:Storyboard,audio:File|undefined,notify:(s:string)=>void):Promise<Blob>{
 if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream)throw Error("Browser canvas/video recording is unsupported");
 const canvas=document.createElement("canvas");canvas.width=1280;canvas.height=720;
 const ctx=canvas.getContext("2d");if(!ctx)throw Error("Canvas unavailable");const sound=new AudioContext();let recorder:MediaRecorder|undefined;let animation=0;let stream:MediaStream|undefined;
 try{await sound.resume();const destination=sound.createMediaStreamDestination();const decoded=audio?await sound.decodeAudioData(await audio.arrayBuffer()):null;
 const weights=story.scenes.map(s=>Math.max(1,s.narration.trim().length));const total=weights.reduce((a,b)=>a+b,0);const length=decoded?.duration||story.scenes.length*7;
 const segments=weights.map(w=>Math.max(.1,length*w/total));
 stream=canvas.captureStream(30);destination.stream.getAudioTracks().forEach(track=>stream!.addTrack(track));
 const mime=["video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"].find(x=>MediaRecorder.isTypeSupported(x));
 recorder=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);
 const pieces:Blob[]=[];recorder.ondataavailable=e=>{if(e.data.size)pieces.push(e.data)};
 const finished=new Promise<Blob>((resolve,reject)=>{recorder!.onstop=()=>resolve(new Blob(pieces,{type:recorder!.mimeType||"video/webm"}));recorder!.onerror=()=>reject(Error("Recording failed"))});
 let source:AudioBufferSourceNode|undefined;
 if(decoded){source=sound.createBufferSource();source.buffer=decoded;source.connect(destination)}
 draw(ctx,l,story.scenes[0],0,story.scenes.length,0);recorder.start(200);source?.start();
 let passed=0;for(let i=0;i<story.scenes.length;i++){notify(`Rendering ${l.chapter}: scene ${i+1}/${story.scenes.length}`);const duration=segments[i],start=performance.now();await new Promise<void>(resolve=>{const frame=()=>{const p=Math.min(1,(performance.now()-start)/(duration*1000));draw(ctx,l,story.scenes[i],i,story.scenes.length,p);if(p<1)animation=requestAnimationFrame(frame);else resolve()};frame()});passed+=duration}
 recorder.stop();return await finished;
 }finally{cancelAnimationFrame(animation);if(recorder?.state==="recording")recorder.stop();stream?.getTracks().forEach(t=>t.stop());await sound.close()}
}
function download(blob:Blob,name:string){const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)}
export default function BulkFactory({token}:{token:string}){
 const [board,setBoard]=useState("NCERT/CBSE"),[grade,setGrade]=useState(6),[subject,setSubject]=useState("Science"),[chapter,setChapter]=useState(""),[topic,setTopic]=useState(""),[source,setSource]=useState(""),[rows,setRows]=useState<Lesson[]>(defaultRows),[items,setItems]=useState<Record<string,Work>>({}),[selected,setSelected]=useState<string[]>([]),[audio,setAudio]=useState<Record<string,File>>({}),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);const stop=useRef(false);
 useEffect(()=>{try{const d=JSON.parse(localStorage.getItem(storageKey)||"{}");if(Array.isArray(d.rows))setRows(d.rows);if(d.items&&typeof d.items==="object")setItems(d.items)}catch{}},[]);
 useEffect(()=>{try{localStorage.setItem(storageKey,JSON.stringify({rows,items:Object.fromEntries(Object.entries(items).map(([id,v])=>[id,{state:v.state==="rendered"?"draft":v.state,story:v.story}]))}))}catch{}},[rows,items]);
 const visible=useMemo(()=>rows.filter(r=>r.grade===grade&&r.subject===subject&&r.board===board),[rows,grade,subject,board]);
 function add(){if(!chapter.trim()||!topic.trim()||!source.trim()){setMessage("Add a chapter, topic and verified source notes first.");return}const lesson={id:[board,grade,subject,chapter.trim()].join("::"),grade,board,subject,chapter:chapter.trim(),topic:topic.trim(),source:source.trim()};setRows(prev=>[...prev.filter(x=>x.id!==lesson.id),lesson]);setChapter("");setTopic("");setSource("");setMessage("Chapter added. Select it for draft generation.")}
 async function generate(l:Lesson){setMessage(`Generating ${l.chapter}`);try{const r=await fetch("/api/factory",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify({grade:String(l.grade),subject:l.subject,topic:l.topic,source:l.source})});if(!r.ok)throw Error("AI not configured or quota exhausted");const value=await r.json() as Storyboard;if(!Array.isArray(value.scenes)||!value.scenes.length)throw Error("Invalid AI draft");setItems(prev=>({...prev,[l.id]:{state:"draft",story:value}}));setMessage(`AI draft ready: ${l.chapter}. Review for correctness.`)}catch{setItems(prev=>({...prev,[l.id]:{state:"draft",story:offlineDraft(l)}}));setMessage(`Offline placeholder ready: ${l.chapter}. Not a finished teaching video.`)}}
 async function generateBatch(){setBusy(true);stop.current=false;try{for(const l of rows.filter(x=>selected.includes(x.id))){if(stop.current)break;await generate(l)}}finally{setBusy(false)}}
 async function makeAudio(l:Lesson,story:Storyboard):Promise<File|undefined>{
 if(audio[l.id])return audio[l.id];
 const script=story.scenes.map(s=>s.narration).join("। ");
 if(script.length>2500){setMessage("Narration is longer than the voice API limit. Upload a full voice recording or shorten the script.");return undefined}
 try{
  setMessage("Generating Hindi voice for "+l.chapter);
  const r=await fetch("/api/voice",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text:script}),signal:AbortSignal.timeout(65000)});
  if(!r.ok)throw Error("Voice service unavailable ("+r.status+")");
  return new File([await r.blob()],"voice.wav",{type:"audio/wav"});
 }catch(e){setMessage(String(e)+" — silent rendering available");return undefined}
}
async function render(l:Lesson){setBusy(true);try{const current=items[l.id];const story=current?.story||offlineDraft(l);const voice=await makeAudio(l,story);const video=await renderLesson(l,story,voice,setMessage);setItems(prev=>({...prev,[l.id]:{state:"rendered",story,video}}));setMessage(voice?"Narrated video ready. Download before refreshing.":"Silent video ready; voice could not be generated.")}catch(e){setMessage(String(e))}finally{setBusy(false)}}
async function renderSelected(){setBusy(true);stop.current=false;try{for(const l of rows.filter(x=>selected.includes(x.id))){if(stop.current)break;const story=items[l.id]?.story||offlineDraft(l);const voice=await makeAudio(l,story);const blob=await renderLesson(l,story,voice,setMessage);download(blob,"NOVA-Class-"+l.grade+"-"+l.id.replace(/[^a-z0-9]+/gi,"-")+".webm");setItems(prev=>({...prev,[l.id]:{state:"rendered",story}}));setMessage("Downloaded "+l.chapter+". Files remain on your computer.")}}catch(e){setMessage(String(e))}finally{setBusy(false)}}
 function updateStory(l:Lesson,i:number,narration:string){const old=items[l.id];if(!old)return;setItems(prev=>({...prev,[l.id]:{state:"draft",story:{...old.story,scenes:old.story.scenes.map((s,j)=>i===j?{...s,narration}:s)}}}))}
 function exportCatalog(){download(new Blob([JSON.stringify({schema:"nova-videos-v1",rows,storyboards:Object.fromEntries(Object.entries(items).map(([id,v])=>[id,{state:v.state,story:v.story}]))},null,2)],{type:"application/json"}),"NOVA-Classes-1-to-12-Catalog.json")}
 function importCatalog(file:File){file.text().then(data=>{const parsed=JSON.parse(data);if(!Array.isArray(parsed.rows)||parsed.rows.some((r:Lesson)=>typeof r.id!=="string"||r.grade<1||r.grade>12||!r.chapter||!r.source))throw Error("Invalid catalog");setRows(parsed.rows);setMessage(`Imported ${parsed.rows.length} chapter entries.`)}).catch(()=>setMessage("Invalid catalog JSON"))}
 return <section className="mt-6 space-y-4 rounded-2xl border border-cyan-400/40 p-5"><h2 className="text-2xl font-bold text-cyan-300">🎬 NOVA Bulk Video Factory — Classes 1–12</h2><p className="text-sm text-slate-300">Founder-only. Any grade, configurable board, class-wise subjects and your textbook chapter catalog. Free animated browser video rendering. AI drafts use the existing configured provider; a fallback creates starter scripts only. No paid plans are activated.</p>
 <div className="grid gap-3 sm:grid-cols-3"><select className={field} aria-label="Class" value={grade} onChange={e=>{const g=Number(e.target.value);setGrade(g);setSubject(subjectsByGrade(g)[0])}}>{Array.from({length:12},(_,i)=><option key={i+1} value={i+1}>Class {i+1}</option>)}</select><select className={field} value={subject} onChange={e=>setSubject(e.target.value)}>{subjectsByGrade(grade).map(x=><option key={x}>{x}</option>)}</select><input className={field} value={board} onChange={e=>setBoard(e.target.value)} aria-label="Board" placeholder="Board, e.g. NCERT/CBSE"/></div>
 <p className="text-sm">Add real chapters from your chosen edition or import a saved catalog. The app does not falsely claim every board's complete syllabus is preloaded.</p>
 <div className="grid gap-2"><input className={field} placeholder="Chapter title" value={chapter} onChange={e=>setChapter(e.target.value)}/><input className={field} placeholder="Lesson/topic title" value={topic} onChange={e=>setTopic(e.target.value)}/><textarea className={field} placeholder="Paste verified textbook notes, chapter summary or licensed source material" value={source} onChange={e=>setSource(e.target.value)} rows={4}/><button className={btn} onClick={add}>Add chapter to catalog</button></div>
 <div className="flex flex-wrap gap-2"><button className={btn} onClick={()=>setSelected(visible.map(r=>r.id))}>Select all visible</button><button className={btn} onClick={()=>setSelected([])}>Clear</button><button className={btn} disabled={busy||!selected.length} onClick={generateBatch}>Generate {selected.length} selected drafts</button><button className={btn} disabled={busy||!selected.length} onClick={renderSelected}>Render & download selected videos</button><button className={btn} onClick={()=>{stop.current=true}}>Stop after current task</button><button className={btn} onClick={exportCatalog}>Export catalog & scripts</button><label className={btn}>Import catalog <input className="hidden" type="file" accept=".json,application/json" onChange={e=>{const f=e.target.files?.[0];if(f)importCatalog(f)}}/></label></div><p role="status" aria-live="polite">{message}</p>
 <div className="space-y-3">{visible.length?visible.map(l=>{const v=items[l.id];return <article key={l.id} className="rounded-xl border border-violet-400/30 bg-[#211638] p-4 space-y-2"><label className="flex gap-2 items-center"><input type="checkbox" checked={selected.includes(l.id)} onChange={e=>setSelected(prev=>e.target.checked?[...prev,l.id]:prev.filter(x=>x!==l.id))}/><strong>{l.chapter}</strong></label><p className="text-sm text-slate-300">{l.topic} · {v?.state||"not generated"}</p>
 <div className="flex flex-wrap gap-2"><button className={btn} disabled={busy} onClick={()=>generate(l)}>Generate AI draft</button><button className={btn} disabled={busy} onClick={()=>render(l)}>Render {audio[l.id]?"with uploaded Hindi voice":"with AI Hindi voice"}</button>{v?.video&&<button className={btn} onClick={()=>download(v.video!,`NOVA-Class-${l.grade}-${l.id.replace(/[^a-z0-9]+/gi,"-")}.webm`)}>Download video</button>}{v?.video&&<button className={btn} onClick={()=>{setItems(p=>({...p,[l.id]:{...p[l.id],state:"published"}}));setMessage("Marked published locally. Upload externally yourself; no channel is connected.")}}>Mark published</button>}</div>
 <label className="block text-sm">Optional Hindi voice recording (.mp3, .wav): <input type="file" accept="audio/*" onChange={e=>{const f=e.target.files?.[0];if(f)setAudio(p=>({...p,[l.id]:f}))}}/></label>{v?.story&&<details><summary className="cursor-pointer">Review and edit narration</summary>{v.story.scenes.map((s,i)=><div key={i} className="my-2"><strong>{s.title}</strong><textarea className={field} rows={3} value={s.narration} onChange={e=>updateStory(l,i,e.target.value)}/></div>)}</details>}</article>}):<p>No chapters listed for this class, board and subject yet. Add or import chapter data.</p>}</div>
 <p className="text-xs text-slate-400">Scripts and catalog are saved in this browser; rendered videos are temporary until downloaded. For permanent storage, download the files. Publishing requires review and a channel account. Never leave an unsupervised render tab expecting background production.</p></section>;
}
