/** A single lesson play action runs every explanation, worked question and answer.
 * Practice remains optional, while pause/doubt/navigation cancel pending timers. */
export type Stage='lesson'|'question'|'thinking'|'answer';
export type Check={question:string;answer:string;options?:string[]};
export type AutoAction='question'|'think'|'next'|'finish'|'wait';
export function afterTeacherAudio(stage:Stage,check:Check|undefined,last:boolean):AutoAction{
 if(stage==='thinking')return 'wait';
 if(stage==='lesson'&&check)return 'question';
 if(stage==='question')return 'think';
 return last?'finish':'next';
}
export const thinkingTimeMs=(check:Check)=>check.options?.length?5000:8000;
export function questionNarration(check:Check){
 return 'चलो, अब एक quick question। '+check.question+(check.options?.length?' Options हैं: '+check.options.join('। '):'')+'। कुछ seconds खुद सोचो।';
}
export function answerNarration(check:Check){return 'चलो answer check करते हैं। '+check.answer;}

/** Read the actual generated mono PCM WAV, not a fake volume meter. 50Hz RMS
 * envelope allows the portrait to close its lips during pauses in its own audio. */
export type VoiceEnvelope={values:Float32Array;hz:number};
export function wavEnvelope(bytes:ArrayBuffer):VoiceEnvelope|null{
 if(bytes.byteLength<44)return null;
 const v=new DataView(bytes),four=(o:number)=>String.fromCharCode(...new Uint8Array(bytes,o,4));
 if(four(0)!=='RIFF'||four(8)!=='WAVE')return null;
 let format=0,channels=0,rate=0,bits=0,offset=0,length=0;
 for(let p=12;p+8<=bytes.byteLength;){const name=four(p),n=v.getUint32(p+4,true),start=p+8;if(n>bytes.byteLength-start)return null;
  if(name==='fmt '&&n>=16){format=v.getUint16(start,true);channels=v.getUint16(start+2,true);rate=v.getUint32(start+4,true);bits=v.getUint16(start+14,true);}
  if(name==='data'){offset=start;length=n;break;}
  p=start+n+(n%2);
 }
 if(format!==1||channels!==1||bits!==16||rate<8000||rate>96000||!offset||length<2)return null;
 const hz=50,block=Math.max(1,Math.round(rate/hz)),samples=Math.floor(length/2),values=new Float32Array(Math.ceil(samples/block));
 for(let i=0;i<values.length;i++){let sum=0,n=0;for(let j=i*block;j<Math.min((i+1)*block,samples);j++){const x=v.getInt16(offset+j*2,true)/32768;sum+=x*x;n++;}values[i]=Math.min(1,Math.max(0,(Math.sqrt(sum/Math.max(n,1))-.013)*5.5));}
 return {values,hz:rate/block};
}
export function envelopeAt(e:VoiceEnvelope,time:number){const p=Math.max(0,time*e.hz),i=Math.floor(p),frac=p-i;return (e.values[i]||0)*(1-frac)+(e.values[i+1]||0)*frac;}
/** Browser TTS has no accessible PCM. Use actual speech start / word boundaries
 * for a best-effort mouth cue (not phoneme-accurate lip sync). */
export type MouthCue={started:number;at:number;duration:number;boundary:boolean};
export function mouthFromCue(c:MouthCue,now:number){
 const elapsed=now-(c.boundary?c.at:c.started);
 if(elapsed<0||(c.boundary&&elapsed>c.duration+100))return 0;
 const gate=c.boundary?Math.min(1,elapsed/40,Math.max(0,(c.duration+100-elapsed)/90)):1;
 return Math.max(0,gate)*(.15+.65*Math.abs(Math.sin(elapsed*.017))*Math.pow(Math.abs(Math.sin(elapsed*.011+1)),.45));
}
