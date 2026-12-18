import type {Row,Story} from './bulk-engine';
let atlas:HTMLImageElement|undefined;
let loading:Promise<void>|undefined;
export async function prepareVisuals(story:Story){
 if(!story.scenes.some(s=>s.visual?.startsWith('space:')))return;
 if(!loading)loading=new Promise<void>((resolve,reject)=>{const image=new Image();image.onload=()=>{atlas=image;resolve();};image.onerror=()=>reject(Error('Could not load NOVA astronomy artwork.'));image.src='/cinema/beyond-earth-atlas.webp';}).catch(e=>{loading=undefined;throw e;});
 await loading;
}
const planets=[['Mercury','#a7a9b1',11],['Venus','#e2b77b',17],['Earth','#5ba4ea',18],['Mars','#db785a',14],['Jupiter','#e0ba91',37],['Saturn','#dcbd83',30],['Uranus','#9ddce2',23],['Neptune','#738cdc',22]] as const;
function text(c:CanvasRenderingContext2D,t:string,x:number,y:number,size:number,color='#fff',weight='600'){c.font=weight+' '+size+'px Arial';c.fillStyle=color;c.fillText(t,x,y);}
function wrap(c:CanvasRenderingContext2D,t:string,x:number,y:number,max:number,size:number,color='#fff'){
 c.font='600 '+size+'px Arial';let line='';let j=0;c.fillStyle=color;
 for(const word of t.split(' ')){if(line&&c.measureText(line+' '+word).width>max){c.fillText(line,x,y+j*size*1.25);line=word;j++;}else line+=(line?' ':'')+word;}if(line)c.fillText(line,x,y+j*size*1.25);
}
function sphere(c:CanvasRenderingContext2D,x:number,y:number,r:number,color:string){
 const g=c.createRadialGradient(x-r*.32,y-r*.35,r*.04,x,y,r);g.addColorStop(0,'#fdf9ef');g.addColorStop(.23,color);g.addColorStop(1,'#172337');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
}
function diagram(c:CanvasRenderingContext2D,kind:string,p:number){
 c.save();
 c.fillStyle='#07152cbd';c.beginPath();c.roundRect(61,380,1158,190,20);c.fill();
 text(c,kind==='planets'?'SOLAR SYSTEM · ORDER FROM THE SUN · NOT TO SCALE':kind==='rocky'?'INNER PLANETS · NOT TO SCALE':'OUTER PLANETS · NOT TO SCALE',80,414,18,'#b5f3f3');
 const list=kind==='planets'?planets:kind==='rocky'?planets.slice(0,4):planets.slice(4);
 const sun=kind==='planets';const start=sun?235:210,step=sun?133:280;
 if(sun){sphere(c,120,483,46,'#fbc15b');c.textAlign='center';text(c,'Sun',120,550,19);c.textAlign='start';}
 list.forEach(([name,color,r],j)=>{const x=start+j*step,y=484;const active=j===Math.min(list.length-1,Math.floor(p*list.length));if(active){c.strokeStyle='#92fae7';c.lineWidth=2;c.beginPath();c.arc(x,y,r+10,0,Math.PI*2);c.stroke();}sphere(c,x,y,r*(sun?1:1.25),color);if(name==='Saturn'){c.strokeStyle='#e7cd9c';c.lineWidth=4;c.beginPath();c.ellipse(x,y,r*1.6,r*.38,-.28,0,Math.PI*2);c.stroke();}
 c.textAlign='center';text(c,name,x,550,19);c.textAlign='start';});c.restore();
}
function moonPhases(c:CanvasRenderingContext2D,p:number){
 c.save();c.fillStyle='#07152cdd';c.beginPath();c.roundRect(60,380,1160,190,20);c.fill();text(c,'THE MOON’S APPEARANCE CHANGES · ILLUSTRATION',80,414,20,'#b5f3f3');
 const phases=['New','Waxing crescent','First quarter','Waxing gibbous','Full','Waning gibbous','Last quarter','Waning crescent'];
 phases.forEach((name,j)=>{
  const x=125+j*146,y=482,r=28;c.fillStyle='#334054';c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  if(j===4){c.fillStyle='#f5f0d1';c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
  else if(j!==0){const right=j<4,amount=right?j:8-j;c.save();c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.clip();c.fillStyle='#f5f0d1';
   c.beginPath();c.arc(x,y,r,right?-Math.PI/2:Math.PI/2,right?Math.PI/2:Math.PI*1.5);c.closePath();c.fill();
   if(amount===1||amount===3){c.fillStyle=amount===1?'#334054':'#f5f0d1';c.beginPath();c.ellipse(x,y,r*.68,r,0,0,Math.PI*2);c.fill();}
   c.restore();}
  if(j===Math.min(7,Math.floor(p*8))){c.strokeStyle='#8bead8';c.lineWidth=2;c.beginPath();c.arc(x,y,r+5,0,2*Math.PI);c.stroke();}
  c.textAlign='center';text(c,name,x,540,15);c.textAlign='start';
 });c.restore();
}
export function drawSpace(c:CanvasRenderingContext2D,row:Row,story:Story,i:number,p:number):boolean{
 const s=story.scenes[i],kind=s.visual?.slice(6);if(!s.visual?.startsWith('space:')||!kind)return false;
 const tiles:Record<string,number>={roof:0,sun:2,earth:1,planets:2,rocky:2,giants:2,moon:3,comet:0,stars:0,galaxy:0,quiz:1};
 const tile=tiles[kind]??0;
 c.fillStyle='#071427';c.fillRect(0,0,1280,720);
 if(atlas){const tw=atlas.naturalWidth/2,th=atlas.naturalHeight/2,z=1.015+.09*p;const cw=tw/z,ch=th/z;
  c.drawImage(atlas,(tile%2)*tw+(tw-cw)/2,Math.floor(tile/2)*th+(th-ch)/2,cw,ch,0,0,1280,720);}
 // Give text a dark readable scrim, while retaining the original artwork and a slow camera push.
 const g=c.createLinearGradient(0,0,0,720);g.addColorStop(0,'#061022d9');g.addColorStop(.30,'#06102225');g.addColorStop(.57,'#06102220');g.addColorStop(1,'#061022f5');c.fillStyle=g;c.fillRect(0,0,1280,720);
 text(c,'NOVA  /  SPACE EXPLORERS  /  CLASS '+row.grade,48,43,21,'#a5f2e9','bold');
 c.textAlign='right';text(c,'MISSION '+(i+1)+' / '+story.scenes.length,1230,43,18,'#e1f5fa');c.textAlign='start';
 wrap(c,s.title,48,100,1180,45);
 if(['planets','rocky','giants'].includes(kind))diagram(c,kind,p);
 else if(kind==='moon')moonPhases(c,p);
 // Use curated statements instead of irrelevant generic illustrations for this lesson.
 const point=Math.min(s.points.length-1,Math.floor(Math.min(.999,p)*s.points.length));
 c.fillStyle='#071427ef';c.beginPath();c.roundRect(40,586,1200,92,18);c.fill();c.fillStyle='#73e7bd';c.fillRect(60,606,6,48);
 wrap(c,s.points[point]||s.title,84,638,1115,30);
 c.fillStyle='#ffffff35';c.fillRect(40,695,1200,5);c.fillStyle='#76e5bf';c.fillRect(40,695,1200*(i+p)/story.scenes.length,5);
 return true;
}
