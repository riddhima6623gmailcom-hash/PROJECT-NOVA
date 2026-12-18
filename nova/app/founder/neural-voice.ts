/** Browser-only neural voice. The model is downloaded once and inference runs locally. */
import type { StyleTextToSpeech2Model, PreTrainedTokenizer } from '@huggingface/transformers';
const modelId = 'onnx-community/Kokoro-82M-v1.0-ONNX';
const rate = 24000;
type Progress = (text: string) => void;
type Loaded = {model: StyleTextToSpeech2Model; tokenizer: PreTrainedTokenizer; voice: Float32Array; runtime: typeof import('@huggingface/transformers'); device: 'webgpu' | 'wasm'};
let cached: Promise<Loaded> | undefined;
let gpuFailed = false;
let report: Progress = () => {};
async function load(note: Progress): Promise<Loaded> {
  report = note;
  if (!cached) {
    cached = (async () => {
      report('Loading free neural Hindi voice — first download may take a few minutes…');
      const runtime = await import('@huggingface/transformers');
      runtime.env.allowLocalModels = false;
      runtime.env.useBrowserCache = true;
      if(runtime.env.backends.onnx.wasm) {
        runtime.env.backends.onnx.wasm.numThreads = globalThis.crossOriginIsolated ? Math.min(4,Math.max(1,navigator.hardwareConcurrency||2)) : 1;
      }
      const gpu=(navigator as Navigator & {gpu?:{requestAdapter:()=>Promise<unknown>}}).gpu;
      let device: 'webgpu'|'wasm' = !gpuFailed && gpu && await gpu.requestAdapter().catch(()=>null) ? 'webgpu' : 'wasm';
      async function getModel() {
        const options = {device, dtype:'q8' as const, progress_callback: (p: import('@huggingface/transformers').ProgressInfo) => {
          if(p.status==='progress')report('Downloading free neural voice model · '+Math.round(p.progress)+'% · '+p.file);
        }};
        try{return await runtime.StyleTextToSpeech2Model.from_pretrained(modelId,options);}
        catch(error){if(device==='wasm')throw error;gpuFailed=true;device='wasm';report('GPU unavailable for this model; using local CPU.');return runtime.StyleTextToSpeech2Model.from_pretrained(modelId,{...options,device});}
      }
      const [model, tokenizer, voice] = await Promise.all([
        getModel(),
        runtime.AutoTokenizer.from_pretrained(modelId),
        fetch('https://huggingface.co/' + modelId + '/resolve/main/voices/hf_alpha.bin').then(async r=>{
          if(!r.ok) throw Error('Hindi voice model download failed ('+r.status+').');
          const b=await r.arrayBuffer(); if(b.byteLength < 256*4*510)throw Error('Invalid Hindi voice model');
          return new Float32Array(b);
        }),
      ]);
      report('Neural voice ready · '+(device==='webgpu'?'GPU':'CPU'));
      return { model, tokenizer, voice, runtime, device };
    })().catch(error=>{cached=undefined;throw error;});
  }
  return cached;
}
export function splitPhonemes(text:string):string[] {
  return text.trim().split(/\n+/).flatMap(line=>{
    const words=line.trim().split(/\s+/); const parts:string[]=[];let part='';
    for(const word of words){if(part && (part+' '+word).length>300){parts.push(part);part='';}part+=(part?' ':'')+word;}
    if(part)parts.push(part);
    return parts.map(p=>p.replace(/[।॥]+$/,'')+'.');
  }).filter(x=>x.length>1);
}
function wav(parts:Float32Array[]):ArrayBuffer{
  const gap=Math.round(rate*.13);const length=parts.reduce((n,p,i)=>n+p.length+(i?gap:0),0);
  const b=new ArrayBuffer(44+length*2),v=new DataView(b);const ascii=(offset:number,s:string)=>{for(let i=0;i<s.length;i++)v.setUint8(offset+i,s.charCodeAt(i));};
  ascii(0,'RIFF');v.setUint32(4,b.byteLength-8,true);ascii(8,'WAVE');ascii(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);ascii(36,'data');v.setUint32(40,length*2,true);
  let offset=44;for(let i=0;i<parts.length;i++){if(i)offset+=gap*2;for(const x of parts[i]){const n=Math.max(-1,Math.min(1,Number.isFinite(x)?x:0));v.setInt16(offset,Math.round(n*(n<0?32768:32767)),true);offset+=2;}}
  return b;
}
export async function neuralHindi(text:string,token:string,note:Progress):Promise<ArrayBuffer>{
  if(!/[\u0900-\u097f]/.test(text))throw Error('This narration is written in Roman Hindi. Replace it with Devanagari Hindi first for clear pronunciation.');
  const reply=await fetch('/api/factory/free-voice',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({text,phonemes:true}),signal:AbortSignal.timeout(45000)});
  if(!reply.ok)throw Error('Hindi pronunciation preparation failed ('+reply.status+').');
  const {phonemes}=await reply.json() as {phonemes:string};
  if(!phonemes?.trim())throw Error('No Hindi pronunciation was prepared.');
  const chunks=splitPhonemes(phonemes);
  async function synthesize(loaded:Loaded) {
    const {model,tokenizer,voice,runtime,device}=loaded,parts:Float32Array[]=[];
    for(let i=0;i<chunks.length;i++){
      note('Synthesizing Hindi on '+(device==='webgpu'?'GPU':'CPU')+' · sentence '+(i+1)+' / '+chunks.length);
      const {input_ids}=tokenizer(chunks[i],{truncation:false});
      const count=input_ids.dims.at(-1)!-2;
      if(count<1||count>509)throw Error('Hindi pronunciation segment is too long.');
      const style=voice.slice(count*256,(count+1)*256);
      const {waveform}=await model({input_ids,style:new runtime.Tensor('float32',style,[1,256]),speed:new runtime.Tensor('float32',[.96],[1])});
      const samples=Float32Array.from(waveform.data as Float32Array);
      if(!samples.length)throw Error('Neural voice returned empty audio.');
      parts.push(samples);
    }
    if(!parts.length)throw Error('No neural audio generated.');
    return wav(parts);
  }
  const loaded=await load(note);
  try{return await synthesize(loaded);}
  catch(error){
    if(loaded.device==='wasm')throw error;
    gpuFailed=true;cached=undefined;
    await loaded.model.dispose().catch(()=>{});
    note('GPU could not generate this voice. Retrying on local CPU.');
    return synthesize(await load(note));
  }
}
