import { drawOverview } from './overview-visual.ts';
import { conceptVisual } from './lesson-visuals.ts';
import { drawSpace,prepareVisuals } from './space-visuals.ts';
import { checkLength,type LessonLength } from './lesson-length.ts';
import { prebuiltHindi } from './prebuilt-hindi.ts';
export type Scene = { title: string; points: string[]; narration: string; visual?: string };
export type StudyNotes = {summary:string; sections:{title:string;body:string}[]; practice:{question:string;answer:string}[]};
export type Story = { title: string; scenes: Scene[]; study?:StudyNotes };
export type VoiceMode = 'indic'|'neural'|'basic'|'ai';
export type RenderMode = 'fast'|'realtime';
export type Row = { id: string; grade: number; subject: string; chapter: string; topic: string; source: string; board?: string; book?:string; order?:number };
export type Draft = { story: Story; video?: Blob; approved?: boolean; published?: boolean; error?: string; voiceMode?:VoiceMode; durationSeconds?:number; measuredNarrationSeconds?:number; filmSha256?:string; voiceRevision?:string };
export const DB = 'nova-bulk-factory-v1';

export function validateStory(value: unknown): Story {
  const s = value as Story;
  if (!s || typeof s.title !== 'string' || !s.title.trim() || !Array.isArray(s.scenes) || !s.scenes.length || s.scenes.length > 30 ||
    !s.scenes.every(x => x && typeof x.title === 'string' && x.title.trim() &&
      Array.isArray(x.points) && x.points.length <= 8 && x.points.every(y => typeof y === 'string') &&
      typeof x.narration === 'string' && x.narration.trim() && x.narration.length <= 2500)) throw Error('Invalid storyboard; each scene needs a title, points and 1–2500 narration characters.');
  return s;
}
export function mergeRows(rows: Row[], incoming: unknown): Row[] {
  if (!Array.isArray(incoming)) throw Error('Catalog must have a rows array.');
  const next = new Map(rows.map(r => [r.id.toLowerCase(), r]));
  for (const x of incoming) {
    if (!x || !Number.isInteger(x.grade) || x.grade < 1 || x.grade > 12 ||
      !['id','subject','chapter','topic','source'].every(k => typeof x[k] === 'string') ||
      !x.id.trim() || !x.subject.trim() || !x.topic.trim() || x.topic.length > 180 || x.source.length > 12000) throw Error('Invalid catalog row (grade 1–12, subject, chapter, topic, id, source required).');
    next.set(x.id.toLowerCase(), x as Row);
  }
  return [...next.values()];
}
async function db(): Promise<IDBDatabase> {
  return new Promise((resolve,reject) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('records');
    r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error);
  });
}
export async function getLocal<T>(key: string): Promise<T | undefined> {
  const d = await db();
  try { return await new Promise((resolve,reject) => {
    const r=d.transaction('records','readonly').objectStore('records').get(key);
    r.onsuccess=()=>resolve(r.result as T | undefined); r.onerror=()=>reject(r.error);
  }); } finally { d.close(); }
}
export async function readAllDrafts():Promise<Record<string,Draft>> {
  const d=await db();
  try{return await new Promise((resolve,reject)=>{
    const output:Record<string,Draft>={};
    const cursor=d.transaction('records','readonly').objectStore('records').openCursor(IDBKeyRange.bound('draft:','draft:\uffff'));
    cursor.onsuccess=()=>{const c=cursor.result;if(!c){resolve(output);return;}output[String(c.key)]=c.value as Draft;c.continue();};
    cursor.onerror=()=>reject(cursor.error);
  });}finally{d.close();}
}
export async function putLocal(key: string, value: unknown): Promise<void> {
  const d=await db();
  try { await new Promise<void>((resolve,reject) => {
    const tx=d.transaction('records','readwrite'); tx.objectStore('records').put(value,key);
    tx.oncomplete=()=>resolve(); tx.onerror=()=>reject(tx.error); tx.onabort=()=>reject(tx.error);
  }); } finally { d.close(); }
}
export async function generateStory(row: Row, token: string, length:LessonLength='full',targetWords?:number): Promise<Story> {
  const r=await fetch('/api/factory',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
    body:JSON.stringify({grade:String(row.grade),subject:row.subject,topic:row.topic,source:row.source,bulk:true,length,targetWords}),signal:AbortSignal.timeout(125000)});
  const data=await r.json();
  if(!r.ok) throw Error(data.error||'Lesson generation failed');
  return validateStory(data);
}
function lines(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, line: number, limit: number) {
  let part='', index=0;
  for(const word of text.split(/\s+/)) {
    const candidate=(part+' '+word).trim();
    if(part && ctx.measureText(candidate).width>max) {
      ctx.fillText(part,x,y+index*line,max); index++; part=word;
      if(index>=limit) return;
    } else part=candidate;
  }
  if(part && index<limit) ctx.fillText(part,x,y+index*line,max);
}
export function drawScene(canvas: HTMLCanvasElement, row: Row, story: Story, i: number, progress: number) {
  const c=canvas.getContext('2d'); if(!c) throw Error('Canvas not supported');
  const s=story.scenes[i]; const w=canvas.width,h=canvas.height;
  c.save(); c.scale(w/1280,h/720);
  if(drawSpace(c,row,story,i,progress)){c.restore();return;}
  const palette=/math|physics|chemistry|science|biology/i.test(row.subject)?['#06182e','#153e52','#71e7bd']:/history|geography|political|social/i.test(row.subject)?['#271b2c','#553b38','#f7cb75']:['#1c1840','#42285b','#b6a5ff'];
  const g=c.createLinearGradient(0,0,1280,720);g.addColorStop(0,palette[0]);g.addColorStop(1,palette[1]);c.fillStyle=g;c.fillRect(0,0,1280,720);
  c.fillStyle='#ffffff0b';c.beginPath();c.arc(1150,20,320,0,2*Math.PI);c.fill();
  c.fillStyle=palette[2];c.font='bold 20px Arial';c.fillText('NOVA  /  CLASS '+row.grade+'  /  '+row.subject.toUpperCase(),42,50,1195);
  c.fillRect(42,72,100,4);
  c.fillStyle='#fff';c.font='bold 46px Arial';lines(c,s.title,42,127,1180,53,2);
  if(!drawOverview(c,s,progress,palette[2])){
  c.fillStyle='#ffffff0e';c.beginPath();c.roundRect(42,205,690,400,20);c.fill();c.beginPath();c.roundRect(755,205,483,400,20);c.fill();
  c.strokeStyle='#ffffff1a';c.lineWidth=1;c.stroke();
  c.font='600 18px Arial';c.fillStyle=palette[2];c.fillText('KEY IDEAS',66,235);
  c.fillText('VISUAL EXPLORATION',780,235);
  s.points.slice(0,4).forEach((p,j)=>{
    const delay=j*.12;const a=Math.max(0,Math.min(1,(progress-delay)*12));
    c.globalAlpha=.35+.65*a;c.fillStyle=palette[2];c.beginPath();c.arc(72,273+j*84,7,0,Math.PI*2);c.fill();
    c.fillStyle='#fff';c.font='28px Arial';lines(c,p,93+10*(1-a),284+j*84,610,33,2);
  });c.globalAlpha=1;
  const title=(s.title+' '+s.visual).toLowerCase();
  const pulse=(Math.sin(progress*Math.PI*6)+1)/2;
  if(s.visual&&conceptVisual(c,s.visual,progress,s.title)){ /* Explicit concept diagram. */ } else if(!/number line|timeline/.test(title)&&(/fraction|pizza|chocolate|half|quarter|numerator|denominator|equivalent/.test(title)||/\d+\s*\/\s*\d+/.test(title))) {
    const match=s.title.match(/(\d+)\s*\/\s*(\d+)/);const den=match?Number(match[2]):4;const num=match?Number(match[1]):1;
    if(den>=1&&den<=20&&num<=den&&num>=0) {
      const cx=995,cy=394,r=115+3*pulse;
      for(let k=0;k<den;k++){c.beginPath();c.moveTo(cx,cy);c.arc(cx,cy,r,-Math.PI/2+k*Math.PI*2/den,-Math.PI/2+(k+1)*Math.PI*2/den);c.closePath();c.fillStyle=k<num?'#71e7bd':'#4f6280';c.fill();c.strokeStyle='#192c45';c.lineWidth=4;c.stroke();}
      c.fillStyle='#fff';c.font='bold 36px Arial';c.textAlign='center';c.fillText((match?'':'Example: ')+num+'/'+den,cx,560);c.textAlign='start';
    } else {c.fillStyle='#9ee8e0';c.font='bold 34px Arial';lines(c,'Each whole is divided into equal parts.',800,380,390,42,3);}
  } else if(/number line/.test(title)){
    c.strokeStyle='#c2fff0';c.lineWidth=5;c.beginPath();c.moveTo(810,410);c.lineTo(1180,410);c.stroke();
    for(let k=0;k<=4;k++){const x=810+92.5*k;c.beginPath();c.moveTo(x,390);c.lineTo(x,430);c.stroke();c.fillStyle='#fff';c.font='24px Arial';c.fillText(k===0?'0':k===4?'1':k+'/4',x-14,475);}
    c.fillStyle='#f7cb75';c.beginPath();c.arc(810+370*progress,410,13,0,Math.PI*2);c.fill();
  } else {
    const n=Math.max(1,Math.min(4,s.points.length)); const step=Math.min(n-1,Math.floor(progress*n));
    for(let k=0;k<n;k++){const yy=247+k*77;c.fillStyle=k===step?'#6be0c0':'#526482';c.fillRect(790,yy,415,58);c.fillStyle=k===step?'#162d42':'#fff';c.font='bold 24px Arial';lines(c,s.points[k]||s.title,808,yy+25,385,26,2);}
  }
  }
  c.fillStyle='#ffffff25';c.fillRect(42,650,1196,8);c.fillStyle='#70e4c1';c.fillRect(42,650,1196*(i+progress)/story.scenes.length,8);
  c.fillStyle='#bde9ec';c.font='20px Arial';c.fillText('Riddhima Joshi  •  NOVA Video Academy',42,695);c.textAlign='right';c.fillText('Scene '+(i+1)+' / '+story.scenes.length,1238,695);c.restore();
}
const pause=(ms:number)=>new Promise<void>(r=>setTimeout(r,ms));
export async function voiceBytes(text:string, note:(s:string)=>void,token:string,mode:VoiceMode,stop=()=>false):Promise<ArrayBuffer>{
  const aiVoice=mode==='ai';
  const k='audio:'+mode+'-hi-v3:'+text;
  let bytes=await getLocal<ArrayBuffer>(k);
  if(!bytes) {
    if(mode==='indic'){
      const baked=await prebuiltHindi(text);
      if(baked){note('Using pre-generated female Hindi narration');bytes=baked;}
      else {const {indicHindi}=await import('./indic-hindi');bytes=await indicHindi(text,note,stop);}
      await putLocal(k,bytes);return bytes;
    }
    if(mode==='neural'){
      const {neuralHindi}=await import('./neural-voice');
      bytes=await neuralHindi(text,token,note);
      await putLocal(k,bytes);
      return bytes;
    }
    const last=Number(await getLocal<number>('lastVoice')||0);
    const wait=aiVoice?Math.max(0,25000-(Date.now()-last)):0;
    if(wait){note('Waiting for existing voice API quota…');await pause(wait);}
    if(aiVoice)await putLocal('lastVoice',Date.now());
    const r=await fetch(aiVoice?'/api/voice':'/api/factory/free-voice',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({text}),signal:AbortSignal.timeout(85000)});
    if(!r.ok) throw Error('Voice service HTTP '+r.status+'. Queue paused; prepared audio has been saved. Retry when free quota/service is available.');
    bytes=await r.arrayBuffer(); await putLocal(k,bytes);
  }
  return bytes;
}
export async function renderStory(canvas: HTMLCanvasElement,row: Row,story: Story,ctx: AudioContext,note: (s:string)=>void,stop:()=>boolean,token:string,mode:VoiceMode='indic',renderMode:RenderMode='fast',length:LessonLength='revision'): Promise<{video:Blob;durationSeconds:number}> {
  if(renderMode==='fast'){
    const {fastSupport}=await import('./fast-render');
    if(!await fastSupport(canvas.width,canvas.height))throw Error('Fast export is not supported in this browser. Use updated desktop Chrome or Edge, or select compatibility mode.');
  }
  await prepareVisuals(story);
  const audio: AudioBuffer[]=[];
  for(let i=0;i<story.scenes.length;i++){
    if(stop()) throw Error('Queue paused.');
    note('Preparing Hindi narration '+(i+1)+' / '+story.scenes.length);
    const bytes=await voiceBytes(story.scenes[i].narration,note,token,mode,stop);
    audio.push(await ctx.decodeAudioData(bytes.slice(0)));
  }
  if(stop()) throw Error('Queue paused.');
  const durationSeconds=audio.reduce((sum,buffer)=>sum+buffer.duration,0);
  checkLength(durationSeconds,length);
  if(renderMode==='fast'){
    const {fastSupport,fastRender}=await import('./fast-render');
    if(await fastSupport(canvas.width,canvas.height)){
      note('Fast rendering — narration ready, encoding frames directly…');
      try{
        const video=await fastRender(canvas,audio,(scene,progress)=>drawScene(canvas,row,story,scene,progress),note,stop);
        return {video,durationSeconds};
      }catch(e){if(stop())throw Error('Queue paused.');throw Error('Fast export failed. Narration is cached. Choose compatibility mode to retry without regenerating it: '+(e instanceof Error?e.message:String(e)));}
    }
    throw Error('Fast export is not supported on this browser. Narration is cached. Use updated desktop Chrome or Edge, or choose compatibility mode.');
  }
  if (typeof MediaRecorder==='undefined' || typeof canvas.captureStream!=='function') throw Error('Compatibility recording requires desktop Chrome or Edge.');
  await ctx.resume();const dest=ctx.createMediaStreamDestination();const stream=canvas.captureStream(24);
  dest.stream.getAudioTracks().forEach(t=>stream.addTrack(t));
  const mime=['video/webm;codecs=vp8,opus','video/webm','video/mp4'].find(m=>MediaRecorder.isTypeSupported(m));
  const recorder=new MediaRecorder(stream,{...(mime?{mimeType:mime}:{}),videoBitsPerSecond:450000,audioBitsPerSecond:96000});
  const chunks:Blob[]=[];let raf=0;let source:AudioBufferSourceNode|undefined;
  const done=new Promise<Blob>((resolve,reject)=>{recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};recorder.onstop=()=>resolve(new Blob(chunks,{type:recorder.mimeType}));recorder.onerror=()=>reject(Error('Browser recorder failed'));});
  try {
    drawScene(canvas,row,story,0,0);recorder.start(1000);
    for(let i=0;i<audio.length;i++){
      if(stop())throw Error('Queue paused.');
      note('Compatibility recording scene '+(i+1)+' / '+audio.length+' — keep tab visible');
      source=ctx.createBufferSource();source.buffer=audio[i];source.connect(dest);
      const start=ctx.currentTime,duration=audio[i].duration;
      const animate=()=>{drawScene(canvas,row,story,i,Math.max(0,Math.min(1,(ctx.currentTime-start)/duration)));if(!stop())raf=requestAnimationFrame(animate);};
      await new Promise<void>((resolve,reject)=>{source!.onended=()=>resolve();try{source!.start();animate();}catch(e){reject(e);}});
      cancelAnimationFrame(raf);
    }
    if(stop())throw Error('Queue paused.');recorder.stop();const video=await done;
    if(!video.size)throw Error('Empty video render');
    return {video,durationSeconds};
  } finally {cancelAnimationFrame(raf);try{source?.stop();}catch{}if(recorder.state!=='inactive')recorder.stop();stream.getTracks().forEach(t=>t.stop());dest.disconnect();}
}

