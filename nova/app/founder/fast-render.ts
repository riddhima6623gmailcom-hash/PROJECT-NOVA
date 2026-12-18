import {muxWebM,type Packet} from './webm.ts';
const FPS=12, SAMPLE_RATE=48000, PCM_BLOCK=960;
const yieldUI=()=>new Promise<void>(r=>setTimeout(r,0));
const checkStop=(stop:()=>boolean)=>{if(stop())throw Error('Queue paused.');};
export async function fastSupport(width:number,height:number){
 if(typeof VideoEncoder==='undefined'||typeof VideoFrame==='undefined'||typeof AudioEncoder==='undefined'||typeof AudioData==='undefined')return false;
 try{
  const [v,a]=await Promise.all([VideoEncoder.isConfigSupported({codec:'vp8',width,height,bitrate:600000,framerate:FPS,latencyMode:'quality'}),AudioEncoder.isConfigSupported({codec:'opus',sampleRate:SAMPLE_RATE,numberOfChannels:1,bitrate:72000})]);
  return !!(v.supported&&a.supported);
 }catch{return false;}
}
/** Resample and downmix, keeping complete unaccelerated narration. */
export function monoPCM(audio:AudioBuffer[],rate=SAMPLE_RATE){
 const counts=audio.map(a=>Math.max(1,Math.round(a.duration*rate)));
 const data=new Float32Array(counts.reduce((a,b)=>a+b,0));let offset=0;
 audio.forEach((a,i)=>{
  const channels=Array.from({length:a.numberOfChannels},(_,c)=>a.getChannelData(c));
  if(a.sampleRate===rate&&a.numberOfChannels===1&&counts[i]===a.length){data.set(channels[0],offset);offset+=counts[i];return;}
  for(let n=0;n<counts[i];n++){const pos=n*a.sampleRate/rate;const left=Math.min(a.length-1,Math.floor(pos));const right=Math.min(a.length-1,left+1);const f=pos-left;let value=0;for(const samples of channels)value+=samples[left]+(samples[right]-samples[left])*f;data[offset+n]=value/channels.length;}
  offset+=counts[i];
 });
 return {data,counts};
}
export async function fastRender(canvas:HTMLCanvasElement,audio:AudioBuffer[],draw:(scene:number,progress:number)=>void,note:(text:string)=>void,stop:()=>boolean):Promise<Blob>{
 const {data,counts}=monoPCM(audio);const duration=data.length/SAMPLE_RATE;
 if(!duration||duration>60*60)throw Error('Invalid audio duration for fast rendering');
 const packets:Packet[]=[];let failure:Error|undefined;let desc:Uint8Array<ArrayBuffer>|undefined;
 const error=(e:DOMException)=>{failure=e;};
 const video=new VideoEncoder({output:chunk=>{const data=new Uint8Array(chunk.byteLength);chunk.copyTo(data);packets.push({track:1,key:chunk.type==='key',timestamp:chunk.timestamp,data});},error});
 const voice=new AudioEncoder({output:(chunk,meta)=>{
  if(meta?.decoderConfig?.description){const d=meta.decoderConfig.description;desc=ArrayBuffer.isView(d)?new Uint8Array(new Uint8Array(d.buffer,d.byteOffset,d.byteLength)):new Uint8Array(new Uint8Array(d));}
  const buf=new Uint8Array(chunk.byteLength);chunk.copyTo(buf);packets.push({track:2,key:true,timestamp:Math.max(0,chunk.timestamp),data:buf});
 },error});
 async function guard(){checkStop(stop);if(failure)throw failure;}
 try{
  video.configure({codec:'vp8',width:canvas.width,height:canvas.height,bitrate:600000,framerate:FPS,latencyMode:'quality'});
  voice.configure({codec:'opus',sampleRate:SAMPLE_RATE,numberOfChannels:1,bitrate:72000});
  note('Fast export: encoding narration…');
  // AudioEncoder works on explicit timestamps; no real-time playback required.
  for(let i=0;i<data.length;i+=PCM_BLOCK){
   await guard();const samples=new Float32Array(PCM_BLOCK);samples.set(data.subarray(i,i+PCM_BLOCK));
   const frame=new AudioData({format:'f32-planar',sampleRate:SAMPLE_RATE,numberOfFrames:PCM_BLOCK,numberOfChannels:1,timestamp:Math.round(i*1e6/SAMPLE_RATE),data:samples});
   try{voice.encode(frame);}finally{frame.close();}
   if(voice.encodeQueueSize>60)await voice.flush();
   if(i%(PCM_BLOCK*100)===0)await yieldUI();
  }
  await voice.flush();await guard();
  // Each scene is generated from an explicit frame clock, without depending on playback timing.
  const frames=Math.ceil(duration*FPS);
  let scene=0,start=0,end=counts[0]/SAMPLE_RATE;
  for(let i=0;i<frames;i++){
   await guard();
   const t=i/FPS;let newScene=false;
   while(t>=end&&scene+1<counts.length){scene++;start=end;end+=counts[scene]/SAMPLE_RATE;newScene=true;}
   draw(scene,Math.max(0,Math.min(1,(t-start)/(end-start))));
   const timestamp=Math.round(i*1e6/FPS);
   const frame=new VideoFrame(canvas,{timestamp,duration:Math.max(1,Math.round(Math.min(1/FPS,duration-t)*1e6))});
   try{video.encode(frame,{keyFrame:newScene||i%(FPS*4)===0});}finally{frame.close();}
   if(video.encodeQueueSize>32)await video.flush();
   if(i%FPS===0){note('Fast export: '+Math.floor(100*i/frames)+'% · scene '+(scene+1)+' / '+counts.length);await yieldUI();}
  }
  await video.flush();await guard();note('Finalising video…');
  return muxWebM(packets,canvas.width,canvas.height,FPS,duration*1000,desc);
 }finally{if(video.state!=='closed')video.close();if(voice.state!=='closed')voice.close();}
}
