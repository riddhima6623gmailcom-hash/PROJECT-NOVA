// Optional local inference: this downloads open model weights, not a cloud AI API.
// On a compatible GPU, use the smaller float16 quantization. CPU mode is slower.
const system='You are NOVA, a fictional school study assistant. Answer academic questions accurately and safely for the student grade. By default use conversational Hinglish: simple Hindi in Devanagari with familiar English school terms, not difficult Hindi. Use English only if explicitly requested. Preserve accurate names, calculations and original language examples. Show the reasoning and one relatable example. Do not request personal details or claim an unverified fact. Never invent textbook passages. Follow the exact JSON format requested. Return JSON only.';
export async function createLocalTutor(note:(s:string)=>void){
 const {pipeline,env}=await import('@huggingface/transformers');
 env.allowLocalModels=false;
 env.useBrowserCache=true;
 // Vercel is not cross-origin isolated; avoid worker/multi-thread initialization failures.
 if(env.backends.onnx.wasm){
  env.backends.onnx.wasm.numThreads=1;
  env.backends.onnx.wasm.proxy=false;
  env.backends.onnx.wasm.wasmPaths='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0-dev.20250409-89f8206ba4/dist/';
 }
 const gpu=(navigator as unknown as {gpu?:{requestAdapter:()=>Promise<{features:Set<string>}|null>}}).gpu;
 let fast=false;try{fast=!!(await gpu?.requestAdapter())?.features.has('shader-f16');}catch{}
 note(fast?'Downloading free local AI (~1.22 GB)…':'Downloading free local AI (~1.8 GB). CPU answers may be slow…');
 const load=(useGPU:boolean)=>pipeline('text-generation','onnx-community/Qwen2.5-1.5B-Instruct',{
  device:useGPU?'webgpu':'wasm',dtype:useGPU?'q4f16':'q4',
  progress_callback:p=>{if(p.status==='progress'&&p.file.endsWith('.onnx'))note('Downloading local AI · '+Math.round(p.progress)+'%');}
 });
 let generator;
 try{generator=await load(fast);}
 catch(error){
  if(!fast)throw Error('Local CPU model could not initialize. The device may have insufficient memory or model files may be unavailable. '+String(error));
  note('GPU model could not initialize. Trying single-thread CPU compatibility mode…');
  try{generator=await load(false);}catch(cpuError){throw Error('Both GPU and CPU model initialization failed. '+String(cpuError));}
 }
 let destroyed=false;
 return {
  async prompt(text:string){
   if(destroyed)throw Error('Local AI has been closed.');
   const result=await generator([{role:'system',content:system},{role:'user',content:text}],{max_new_tokens:text.includes('teaching segments in part')?2200:650,do_sample:false,return_full_text:false});
   const value=(result as unknown as {generated_text?:unknown}[])[0]?.generated_text;
   if(typeof value==='string')return value;
   if(Array.isArray(value)){const last=value.at(-1);if(typeof last?.content==='string')return last.content;}
   throw Error('Local AI returned an incomplete answer.');
  },
  destroy(){destroyed=true;void generator.dispose();}
 };
}
