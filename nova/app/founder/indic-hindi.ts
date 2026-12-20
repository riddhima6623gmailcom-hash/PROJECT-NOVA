/** Offline native-Devanagari voice port of Indic Tiny TTS (Sulabh Katiyar).
 * Acoustic weights: CC BY 4.0, data: AI4Bharat Rasa, Vocos MIT.
 * Runtime algorithm adapted from MIT onnx inference; see scripts/INDIC-HINDI-NOTICE.md.
 */
import type * as ORT from 'onnxruntime-web';
import config from './indic-hindi-config.json' with {type:'json'};
const revision='0ec944736087f6815201c3efc6403e58b24ae091';
const root='https://huggingface.co/sulabhkatiyar/indic-tiny-tts-hindi/resolve/'+revision+'/onnx/';
const assets={
 text_encoder:'38df505ea822800d91a13bdc4a670f81ee964e9e0fe24a705590859fe7cfd08f',
 flow_decoder:'923a0472ec4d4c05c43bfc8ea512f8f762cf447b9f6ce1f01043144e1f6d1252',
 vocoder:'44d36238a761750447038895ab194e2378f6f4ba2c2d089a4766fa52810ef353',
};
const charIds=new Map(config.vocab.symbols.flatMap((s,i)=>s.startsWith('c:')?[[s.slice(2),i] as const]:[]));
type Note=(s:string)=>void;
type Runtime=typeof ORT;
type Models={ort:Runtime;encoder:ORT.InferenceSession;flow:ORT.InferenceSession;vocoder:ORT.InferenceSession};
const cacheName='nova-indic-hindi-v1-'+revision;
let loading:Promise<Models>|undefined;
async function modelBytes(name:keyof typeof assets,note:Note){
 const url=root+name+'.onnx';
 const cache=typeof caches!=='undefined'?await caches.open(cacheName).catch(()=>undefined):undefined;
 let response=await cache?.match(url);
 const cached=!!response;
 if(!response){note('First-time Hindi voice download (~91 MB) · '+name.replace('_',' '));response=await fetch(url,{signal:AbortSignal.timeout(180000),credentials:'omit'});if(!response.ok)throw Error('Hindi model download failed: '+response.status+'. Retry on Wi-Fi.');}
 const bytes=await response.arrayBuffer();
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
 if(digest!==assets[name]){await cache?.delete(url);throw Error('Hindi model integrity check failed. Retry download.');}
 if(!cached)await cache?.put(url,new Response(bytes)).catch(()=>{});
 return new Uint8Array(bytes);
}
async function load(note:Note):Promise<Models>{
 if(!loading)loading=(async()=>{
  note('Loading approved Hindi voice model locally…');
  // Use the installed runtime, with the corresponding version-pinned WASM from its
  // public distribution. No hosted speech inference, credentials or token.
  const ort=await import('onnxruntime-web/wasm') as Runtime;
  ort.env.wasm.numThreads=globalThis.crossOriginIsolated?Math.max(1,Math.min(4,navigator.hardwareConcurrency||2)):1;
  ort.env.wasm.proxy=false;
  ort.env.wasm.wasmPaths='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0-dev.20250409-89f8206ba4/dist/';
  const [enc,flow,voc]=await Promise.all([modelBytes('text_encoder',note),modelBytes('flow_decoder',note),modelBytes('vocoder',note)]);
  note('Initializing local Hindi voice model…');
  const options:ORT.InferenceSession.SessionOptions={executionProviders:['wasm'],graphOptimizationLevel:'all'};
  const encoder=await ort.InferenceSession.create(enc,options);let decoder:ORT.InferenceSession|undefined;
  try{decoder=await ort.InferenceSession.create(flow,options);const vocoder=await ort.InferenceSession.create(voc,options);return {ort,encoder,flow:decoder,vocoder};}
  catch(e){await encoder.release().catch(()=>{});await decoder?.release().catch(()=>{});throw e;}
 })().catch(e=>{loading=undefined;throw e;});
 return loading;
}
export function hindiSegments(text:string):string[]{
 const clean=text.normalize('NFC').replace(/[\u200b-\u200d\ufeff]/g,'').replace(/॥/g,'।').replace(/…/g,'।').replace(/\s+/g,' ').trim();
 if(!/[\u0900-\u097f]/.test(clean))throw Error('Hindi narration needs to be in Devanagari.');
 for(const c of clean)if(!charIds.has(c))throw Error('Write spoken numbers and English terms in Hindi letters before rendering. Unsupported character: '+c);
 return (clean.match(/[^।!?\.]+[।!?\.]?|[।!?\.]/g)||[]).flatMap(sentence=>{
  const result:string[]=[];let line='';
  for(const word of sentence.trim().split(/\s+/)){if(line&&(line+' '+word).length>200){result.push(line);line='';}line+=(line?' ':'')+word;}
  if(line&&/[\u0900-\u097f]/.test(line))result.push(line);return result;
 });
}
export function encodeTokens(text:string):BigInt64Array{
 const ids=[BigInt(0)];for(const c of text){const v=charIds.get(c);if(v===undefined)throw Error('Unsupported Hindi character: '+c);ids.push(BigInt(v),BigInt(0));}return new BigInt64Array(ids);
}
// Inverse real FFT with an overlap-add Hann window (1024 samples, hop 256).
const N=1024,H=256;
const rev=Uint16Array.from({length:N},(_,i)=>{let n=0;for(let j=0;j<10;j++)n=n*2+((i>>j)&1);return n;});
const cos=Float64Array.from({length:N/2},(_,i)=>Math.cos(2*Math.PI*i/N));
const sin=Float64Array.from({length:N/2},(_,i)=>Math.sin(2*Math.PI*i/N));
const window=Float64Array.from({length:N},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/N));
export function vocosWave(real:Float32Array,imag:Float32Array,frames:number):Float32Array{
 if(real.length!==513*frames||imag.length!==real.length||frames<2||frames>5000)throw Error('Invalid native Hindi spectrum.');
 const y=new Float64Array(N+H*(frames-1)),env=new Float64Array(y.length);
 const re=new Float64Array(N),im=new Float64Array(N);
 for(let f=0;f<frames;f++){
  for(let k=0;k<N;k++){const j=k<=512?k:N-k;re[rev[k]]=real[j*frames+f];im[rev[k]]=k===0||k===512?0:(k<=512?1:-1)*imag[j*frames+f];}
  for(let size=2;size<=N;size*=2){const half=size/2, stride=N/size;for(let start=0;start<N;start+=size)for(let j=0;j<half;j++){
   const a=start+j,b=a+half,t=j*stride,rr=re[b]*cos[t]-im[b]*sin[t],ii=re[b]*sin[t]+im[b]*cos[t];
   re[b]=re[a]-rr;im[b]=im[a]-ii;re[a]+=rr;im[a]+=ii;
  }}
  for(let j=0;j<N;j++){const k=f*H+j,w=window[j];y[k]+=re[j]*w/N;env[k]+=w*w;}
 }
 return Float32Array.from(y.subarray(N/2,y.length-N/2),(v,i)=>v/Math.max(env[i+N/2],1e-11));
}
function gaussian(n:number,text:string){
 const a=new Float32Array(n);let state=17;for(const c of text)state=Math.imul(state^c.charCodeAt(0),16777619)>>>0;const rnd=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return (state+.5)/4294967296;};
 for(let i=0;i<n;i+=2){const r=Math.sqrt(-2*Math.log(rnd()))*.667,t=2*Math.PI*rnd();a[i]=r*Math.cos(t);if(i+1<n)a[i+1]=r*Math.sin(t);}return a;
}
export type HindiGender='female'|'male';
export function hindiSpeakerId(gender:HindiGender='female'){return config.ids.speakers[gender==='male'?'hi_M':'hi_F'];}
export async function nativeSentence(models:Models,text:string,gender:HindiGender='female'):Promise<Float32Array>{
 const {ort,encoder,flow,vocoder}=models;
 const t=(x:Float32Array,d:number[])=>new ort.Tensor('float32',x,d);
 const i=(x:number)=>new ort.Tensor('int64',BigInt64Array.of(BigInt(x)),[1]);
 const ids=encodeTokens(text);const out=await encoder.run({tokens:new ort.Tensor('int64',ids,[1,ids.length]),token_lengths:i(ids.length),language:i(1),speaker:i(hindiSpeakerId(gender)),style:i(0)});
 const logw=out.logw.data as Float32Array,mu=out.mu_x.data as Float32Array;
 const d=Array.from(logw,w=>Math.ceil(Math.exp(w)));
 const n=d.reduce((a,b)=>a+b,0),pad=Math.ceil(n/2)*2;
 if(!Number.isFinite(n)||n<2||n>5000)throw Error('Narration segment is too long; use shorter sentences.');
 const m=new Float32Array(100*pad);
 for(let c=0;c<100;c++){let j=c*pad;for(let k=0;k<d.length;k++){m.fill(mu[c*d.length+k],j,j+d[k]);j+=d[k];}}
 const mask=new Float32Array(pad);mask.fill(1,0,n);
 const x=gaussian(m.length,text),shape=[1,100,pad],mt=t(m,shape),maskT=t(mask,[1,1,pad]);
 const steps=6;
 for(let step=0;step<steps;step++){
  const o=await flow.run({x:t(x,shape),mask:maskT,mu:mt,t:t(Float32Array.of(step/steps),[1]),cond:out.cond});
  const v=o.v.data as Float32Array;for(let k=0;k<x.length;k++)x[k]+=v[k]/steps;
 }
 const mel=new Float32Array(100*n);for(let c=0;c<100;c++)for(let j=0;j<n;j++)mel[c*n+j]=x[c*pad+j]*config.mel_stats[1]+config.mel_stats[0];
 const spec=await vocoder.run({mel:t(mel,[1,100,n])});
 return vocosWave(spec.real.data as Float32Array,spec.imag.data as Float32Array,n);
}
export function wavPCM(parts:Float32Array[],sentences?:string[]):ArrayBuffer{
 // Questions get a little breathing room; sentence fragments flow together.
 const gaps=parts.map((_,i)=>i===parts.length-1?2400:sentences?.[i]?.endsWith('?')?6720:sentences?.[i]?.endsWith('!')?4800:sentences?.[i]&& !/[।.!?]$/.test(sentences[i])?1680:4080);
 const count=parts.reduce((n,p,i)=>n+p.length+gaps[i],0);if(!count)throw Error('No voice samples generated.');
 const b=new ArrayBuffer(44+2*count),v=new DataView(b);
 for(const [o,s] of [[0,'RIFF'],[8,'WAVE'],[12,'fmt '],[36,'data']] as const)for(let j=0;j<s.length;j++)v.setUint8(o+j,s.charCodeAt(j));
 v.setUint32(4,b.byteLength-8,true);v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,24000,true);v.setUint32(28,48000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);v.setUint32(40,count*2,true);
 let peak=0,sum=0,active=0;for(const p of parts)for(const x of p)if(Number.isFinite(x)){peak=Math.max(peak,Math.abs(x));if(Math.abs(x)>.008){sum+=x*x;active++;}}
 const gain=Math.min(2,.84/Math.max(peak,1e-8),.12/Math.max(Math.sqrt(sum/Math.max(active,1)),1e-8));let o=44;for(const [i,p] of parts.entries()){for(let j=0;j<p.length;j++){const x=p[j],fade=Math.min(1,j/120,(p.length-1-j)/120);const sample=Number.isFinite(x)?Math.max(-1,Math.min(1,x*gain*fade)):0;v.setInt16(o,Math.round(sample*32767),true);o+=2;}o+=gaps[i]*2;}
 return b;
}
export async function indicHindi(text:string,note:Note,stop=()=>false,gender:HindiGender='female'):Promise<ArrayBuffer>{
 const chunks=hindiSegments(text);if(!chunks.length)throw Error('No Hindi sentences found.');
 const models=await load(note);const parts:Float32Array[]=[];
 for(let i=0;i<chunks.length;i++){
  if(stop())throw Error('Queue paused.');
  note((gender==='male'?'Male':'Female')+' Hindi · sentence '+(i+1)+' / '+chunks.length);
  parts.push(await nativeSentence(models,chunks[i],gender));
  await new Promise(r=>setTimeout(r,0));
 }
 return wavPCM(parts,chunks);
}
