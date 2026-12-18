// Render an already narrated original cinematic story using local FFmpeg.
// The scene artwork, captions and neural audio are reusable; no paid service or real-time recording.
// Run from nova/: node scripts/build-cinematic-pilot.mjs path/to/audio-directory
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
const audioDir=process.argv[2];if(!audioDir)throw Error('Provide directory containing scene-0.wav and scene-1.wav.');
const asset='public/cinema/beyond-earth-atlas.webp',out=process.argv[3]||'public/cinema/beyond-earth-preview.mp4';
const temp=path.resolve(audioDir,'renders');fs.mkdirSync(temp,{recursive:true});
const font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';
const fps=15;
function run(bin,args){const r=spawnSync(bin,args,{stdio:['ignore','pipe','pipe'],maxBuffer:8*1024*1024});if(r.status!==0)throw Error(r.stderr.toString());return r.stdout.toString().trim();}
function dur(file){return +run('ffprobe',['-v','error','-show_entries','format=duration','-of','default=nk=1:nw=1',file]);}
function caption(text,x,y,size,face='regular',color='white'){
 const name=path.join(temp,'subtitle-'+Buffer.from(text).toString('hex').slice(0,80)+'.txt');fs.writeFileSync(name,text);
 return `drawtext=fontfile=${face==='bold'?bold:font}:textfile=${name}:fontsize=${size}:fontcolor=${color}:x=${x}:y=${y}:shadowcolor=black@0.65:shadowx=2:shadowy=2`;
}
const frames=(sec)=>Math.max(1,Math.round(sec*fps));
// Tile order: rooftop, Earth, Sun/planets (artist's impression), Moon.
function shot(name,tile,seconds,title,subtitle,opts={}){
  const n=frames(seconds);const x=tile%2?'iw/2':'0',y=tile>=2?'ih/2':'0';
  const crop=`crop=iw/2:ih/2:${x}:${y},scale=2560:1440:flags=lanczos`;
  // Slow cinematic push or pull; every frame is encoded directly, not recorded in real time.
  const z=opts.reverse?`1.10-0.09*on/${n}`:`1.015+0.12*on/${n}`;
  const pan=`zoompan=z='${z}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=${n}:s=1280x720:fps=${fps}`;
  const filters=[crop,pan,'setsar=1','drawbox=x=0:y=0:w=iw:h=65:c=black@0.20:t=fill',
    caption('NOVA  /  SPACE EXPLORERS',52,24,21,'bold','0xafeaff'),
    'drawbox=x=0:y=550:w=iw:h=170:c=black@0.55:t=fill',
    'drawbox=x=52:y=586:w=7:h=90:c=0x67d7c2:t=fill',
    caption(title,76,575,44,'bold'),
    caption(subtitle,78,643,25),
    'format=yuv420p'
  ];
  if(opts.recap){
    filters.splice(5,4,'drawbox=x=0:y=0:w=iw:h=ih:c=black@0.60:t=fill',
      caption('MISSION RECAP',70,134,48,'bold','0xafeaff'),
      caption('The Sun is a star.',76,252,37,'bold'),
      caption('Earth is a planet.',76,332,37,'bold'),
      caption('Earth orbits the Sun.',76,412,37,'bold'),
      caption('Your next mission: explore the other planets.',76,600,25));
  }
  if(tile===2)filters.splice(-1,0,caption('Artist’s impression · not to scale',810,28,17,'regular','0xcee4ef'));
  // Quick dip to black between shots, not a flashing effect.
  filters.push('fade=t=in:s=0:n=6',`fade=t=out:s=${Math.max(0,n-6)}:n=6`);
  const file=path.join(temp,name+'.mp4');
  run('ffmpeg',['-v','error','-y','-threads','2','-filter_threads','1','-i',asset,'-vf',filters.join(','),'-frames:v',String(n),'-an','-c:v','libx264','-preset','veryfast','-crf','25','-threads','2','-pix_fmt','yuv420p',file]);return file;
}
const first=path.resolve(audioDir,'scene-0.wav'),second=path.resolve(audioDir,'scene-1.wav');
const a=dur(first),b=dur(second);
const shots=[
 shot('01-rooftop',0,a*.64,'A mystery above us','What lies beyond our world?'),
 shot('02-into-space',1,a*.36,'Beyond Earth','Our journey begins.',{reverse:true}),
 shot('03-earth',1,b*.57,'Our tiny blue home','Earth is a planet.'),
 shot('04-sun',2,b*.43,'The Sun','A star that gives us light and heat.'),
 shot('05-recap',3,5.5,'Mission recap','Review what you discovered.',{recap:true}),
];
const concat=path.join(temp,'visuals.txt');fs.writeFileSync(concat,shots.map(p=>"file '"+p.replace(/'/g,"'\\''")+"'").join('\n'));
const audio=path.join(temp,'narration.wav');const total=shots.reduce((t,p)=>t+dur(p),0);
run('ffmpeg',['-v','error','-y','-i',first,'-i',second,'-filter_complex',`[0:a][1:a]concat=n=2:v=0:a=1,apad,atrim=duration=${total}[a]`,'-map','[a]','-c:a','pcm_s16le',audio]);
// Original subtle two-note synthesized ambient bed; no existing music.
const bed=`aevalsrc=0.009*sin(2*PI*110*t)+0.005*sin(2*PI*164.81*t)*(0.5+0.5*sin(2*PI*0.15*t)):s=24000:d=${total}`;
run('ffmpeg',['-v','error','-y','-f','concat','-safe','0','-i',concat,'-i',audio,'-f','lavfi','-i',bed,'-filter_complex',`[2:a]afade=t=in:d=1.5,afade=t=out:st=${total-2}:d=2[m];[1:a][m]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.92[a]`,'-map','0:v','-map','[a]','-c:v','copy','-c:a','aac','-b:a','64k','-movflags','+faststart','-shortest',out]);
console.log('Ready',out,'duration',dur(out),'bytes',fs.statSync(out).size);
