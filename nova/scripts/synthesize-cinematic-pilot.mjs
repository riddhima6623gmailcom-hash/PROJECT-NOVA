// Local, free neural narration. Requires the original Kokoro hf_alpha.bin file,
// the cached q8 Kokoro model and espeak-ng. No remote TTS requests.
import fs from 'node:fs';
import path from 'node:path';
import { StyleTextToSpeech2Model, AutoTokenizer, Tensor, env } from '@huggingface/transformers';
import ESpeak from 'espeak-ng';
import { cinematicPilotStory } from '../app/founder/cinematic-pilot.ts';
import { splitPhonemes } from '../app/founder/neural-voice.ts';
const [voiceFile,out]=process.argv.slice(2);if(!voiceFile||!out)throw Error('Usage: node scripts/synthesize-cinematic-pilot.mjs voice.bin output-directory');
fs.mkdirSync(out,{recursive:true});
env.allowRemoteModels=false;
env.allowLocalModels=true;
env.localModelPath=path.resolve('node_modules/@huggingface/transformers/.cache')+'/';
const id='onnx-community/Kokoro-82M-v1.0-ONNX';
const [model,tokenizer]=await Promise.all([StyleTextToSpeech2Model.from_pretrained(id,{device:'cpu',dtype:'q8',session_options:{intra_op_num_threads:4,inter_op_num_threads:1}}),AutoTokenizer.from_pretrained(id)]);
const buffer=fs.readFileSync(voiceFile);
const voice=new Float32Array(buffer.buffer.slice(buffer.byteOffset,buffer.byteOffset+buffer.byteLength));
function wav(samples){const b=Buffer.alloc(44+samples.length*2);b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(24000,24);b.writeUInt32LE(48000,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(samples.length*2,40);for(let i=0;i<samples.length;i++)b.writeInt16LE(Math.max(-32768,Math.min(32767,Math.round(samples[i]*32767))),44+i*2);return b;}
try{
 for(let i=0;i<cinematicPilotStory.scenes.length;i++){
  const file=path.join(out,'scene-'+i+'.wav');if(fs.existsSync(file))continue;
  const scene=cinematicPilotStory.scenes[i];const start=Date.now();
  const espeak=await ESpeak({arguments:['-q','-v','hi','--ipa=3','--phonout','/nova-phonemes','--',scene.narration]});
  const ipa=new TextDecoder().decode(espeak.FS.readFile('/nova-phonemes')).trim(),parts=[];
  for(const chunk of splitPhonemes(ipa)){
   const {input_ids}=tokenizer(chunk,{truncation:false});const count=input_ids.dims.at(-1)-2;
   if(count<1||count>509)throw Error('Invalid phoneme count '+count);
   const {waveform}=await model({input_ids,style:new Tensor('float32',voice.slice(count*256,(count+1)*256),[1,256]),speed:new Tensor('float32',[.96],[1])});
   const samples=Float32Array.from(waveform.data);if(!samples.length)throw Error('No audio');parts.push(samples);
  }
  const total=new Float32Array(parts.reduce((n,a,i)=>n+a.length+(i?3120:0),0)+12000);let off=4800;
  for(const samples of parts){total.set(samples,off);off+=samples.length+3120;}
  fs.writeFileSync(file,wav(total));console.log('Scene',i,'duration',total.length/24000,'elapsed',(Date.now()-start)/1000);
 }
}finally{await model.dispose();}
