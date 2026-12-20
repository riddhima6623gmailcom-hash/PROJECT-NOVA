'use client';
import {useEffect,useRef} from 'react';
import type {Teacher} from './lesson-engine';
import {envelopeAt,mouthFromCue,type MouthCue,type VoiceEnvelope} from './classroom-playback';
type Current<T>={current:T};
const portraits={
 aanya:{x:0,y:0,mx:201,my:164,w:58,h:13},
 arjun:{x:400,y:0,mx:201,my:156,w:56,h:11},
 kiara:{x:0,y:400,mx:202,my:161,w:56,h:12},
 kabir:{x:400,y:400,mx:201,my:167,w:58,h:12},
};
/** The existing fictional portraits are preserved. A small, clipped deformation
 * reuses their original lip pixels; audio amplitude (or word boundaries) drives it. */
export function TalkingTeacher({teacher,speaking,audio,envelope,cue}:{teacher:Teacher;speaking:boolean;audio:Current<HTMLAudioElement|null>;envelope:Current<VoiceEnvelope|null>;cue:Current<MouthCue>}){
 const canvas=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const c=canvas.current,ctx=c?.getContext('2d');if(!c||!ctx)return;
  const img=new Image();let live=true,frame=0,level=0;const face=portraits[teacher.id];
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const draw=(now:number)=>{
   if(!live)return;
   const e=envelope.current,a=audio.current;
   const raw=speaking&&!reduced?(e&&a&&!a.paused?envelopeAt(e,a.currentTime):mouthFromCue(cue.current,now)):0;
   level=level*.45+raw*.55;
   ctx.clearRect(0,0,400,400);ctx.drawImage(img,face.x,face.y,400,400,0,0,400,400);
   if(level>.035){
    const {mx,my,w,h}=face,half=w/2,opening=Math.min(10,level*11),top=my-h/2;
    ctx.save();
    ctx.beginPath();ctx.ellipse(mx,my+1,half+1,h+8,0,0,Math.PI*2);ctx.clip();
    // Dark interior is revealed between upper and lower sections of the actual portrait.
    ctx.fillStyle='#46272d';ctx.beginPath();ctx.ellipse(mx,my+opening*.35,half*.72,opening*.66+1,0,0,Math.PI*2);ctx.fill();
    // Pull the lower lip down, without altering the eyes or face outside the patch.
    const sy=face.y+my, sx=face.x+mx-half-2;
    ctx.drawImage(img,sx,face.y+top,w+4,my-top,mx-half-2,top-opening*.18,w+4,my-top);
    ctx.drawImage(img,sx,sy,w+4,h+9,mx-half-2,my+opening*.66,w+4,h+9-opening*.35);
    ctx.restore();
   }
   if(speaking||level>.035)frame=requestAnimationFrame(draw);
  };
  img.onload=()=>{if(live)frame=requestAnimationFrame(draw);};img.src='/live-classroom/teachers.webp';
  return()=>{live=false;cancelAnimationFrame(frame);};
 },[teacher.id,speaking,audio,envelope,cue]);
 return <canvas ref={canvas} width={400} height={400} className="ns-talking-portrait" role="img" aria-label={teacher.name+(speaking?', speaking AI portrait':', AI teacher portrait')} style={{backgroundPosition:teacher.position}}/>;
}
