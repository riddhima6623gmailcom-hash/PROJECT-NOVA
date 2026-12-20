// Optional local inference: this downloads open model weights, not a cloud AI API.
// On a compatible GPU, use the smaller float16 quantization. CPU mode is slower.
const system='You are NOVA, a fictional school study assistant. Answer academic questions accurately and safely for the student grade. By default use conversational Hinglish: simple Hindi in Devanagari with familiar English school terms, not difficult Hindi. Use English only if explicitly requested. Preserve accurate names, calculations and original language examples. Show the reasoning and one relatable example. Do not request personal details or claim an unverified fact. Never invent textbook passages. Follow the exact JSON format requested. Return JSON only.';
export async function createLocalTutor(note:(s:string)=>void){
 const {pipeline}=await import('@huggingface/transformers');
 const gpu=(navigator as unknown as {gpu?:{requestAdapter:()=>Promise<{features:Set<string>}|null>}}).gpu;
 let fast=false;try{fast=!!(await gpu?.requestAdapter())?.features.has('shader-f16');}catch{}
 note(fast?'Downloading free local AI (~1.22 GB)…':'Downloading free local AI (~1.8 GB). CPU answers may be slow…');
 const generator=await pipeline('text-generation','onnx-community/Qwen2.5-1.5B-Instruct',{
  device:fast?'webgpu':'wasm',dtype:fast?'q4f16':'q4',
  progress_callback:p=>{if(p.status==='progress'&&p.file.endsWith('.onnx'))note('Downloading local AI · '+Math.round(p.progress)+'%');}
 });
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
