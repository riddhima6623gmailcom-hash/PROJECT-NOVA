/** Original concept diagrams. Values match the corresponding prewritten examples. */
export function conceptVisual(c:CanvasRenderingContext2D,kind:string,p:number,title:string):boolean{
 const x=995,y=390,ink='#dcf8ff',mint='#72e7bf',gold='#f8ca71';
 const line=(a:number,b:number,d:number,e:number,color=ink,w=4)=>{c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke();};
 const label=(t:string,a:number,b:number,size=26)=>{c.fillStyle=ink;c.font='bold '+size+'px Arial';c.textAlign='center';c.fillText(t,a,b,420);c.textAlign='start';};
 const dot=(a:number,b:number,r=7,color=mint)=>{c.fillStyle=color;c.beginPath();c.arc(a,b,r,0,Math.PI*2);c.fill();};
 const rect=(a:number,b:number,w:number,h:number,color=mint)=>{c.fillStyle=color;c.fillRect(a,b,w,h);};
 const circle=(a:number,b:number,r:number,color=mint)=>{c.strokeStyle=color;c.lineWidth=4;c.beginPath();c.arc(a,b,r,0,Math.PI*2);c.stroke();};
 if(kind.startsWith('angle:')){
  const deg=Number(kind.slice(6));if(!Number.isFinite(deg)||deg<0||deg>180)return false;
  const a=deg*Math.PI/180,cx=995,cy=440,r=135;
  line(cx,cy,cx+r,cy);line(cx,cy,cx+r*Math.cos(-a),cy+r*Math.sin(-a),mint);
  c.beginPath();c.moveTo(cx,cy);c.arc(cx,cy,55,-a,0);c.closePath();c.fillStyle='#72e7bf55';c.fill();
  c.strokeStyle=gold;c.lineWidth=3;c.beginPath();c.arc(cx,cy,65,-a,0);c.stroke();dot(cx,cy);
  label(deg+'°',x,550,38);return true;
 }
 if(kind==='segment'||kind==='ray'||kind==='parallel'||kind==='bisector'){
  if(kind==='parallel'){line(830,330,1160,330);line(830,440,1160,440,mint);label('Parallel lines',x,550);return true;}
  line(850,400,kind==='ray'?1165:1140,400);dot(850,400);dot(1140,400);label('A',850,445);label('B',1140,445);
  if(kind==='ray'){line(1140,385,1165,400);line(1165,400,1140,415);label('Ray AB',x,550);}
  else if(kind==='bisector'){line(x,255,x,535,gold);c.strokeStyle=mint;c.lineWidth=2;c.setLineDash([5,5]);circle(850,400,190,mint);circle(1140,400,190,mint);c.setLineDash([]);label('90°',x+45,380);}
  else label('Line segment AB',x,550);
  return true;
 }
 if(kind==='rectangle'||kind==='square-grid'||kind==='ten-frame'||kind==='triangle-grid'||kind==='groups'||kind==='factors'){
  let cols=6,rows=4;
  if(kind==='square-grid'){cols=5;rows=5;}
  if(kind==='ten-frame'){cols=5;rows=2;}
  if(kind==='groups'||kind==='factors'){cols=4;rows=3;}
  if(kind==='triangle-grid'){cols=5;rows=5;}
  const size=48,gap=6,ox=x-cols*(size+gap)/2,oy=y-rows*(size+gap)/2;
  const total=cols*rows,visible=Math.round(total*Math.min(1,p*2+.25));
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   if(kind==='triangle-grid'&&i>j)continue;
   const dx=ox+i*(size+gap)+(kind==='triangle-grid'?(cols-j-1)*(size+gap)/2:0),dy=oy+j*(size+gap);
   if(kind==='ten-frame'){const split=title==='Count objects'?6:title==='Make ten another way'?7:10;dot(dx+size/2,dy+size/2,18,j*cols+i<split?mint:gold);}else if(kind==='groups'||kind==='factors'||kind==='triangle-grid')dot(dx+size/2,dy+size/2,18,j*cols+i<visible?mint:'#526482');
   else rect(dx,dy,size,size,j*cols+i<visible?mint:'#526482');
  }
  label(kind==='rectangle'?'6 × 4 grid (example)':kind==='square-grid'?'5 × 5 grid (example)':kind==='ten-frame'?'Ten-frame model':kind==='triangle-grid'?'Growing rows':'3 groups of 4',x,570,24);return true;
 }
 if(kind==='bars'){
  line(825,510,1180,510);line(825,510,825,265);
  const nums=[4,3,6],names=['Mango','Banana','Apple'];
  nums.forEach((n,i)=>{const h=n*35,dx=855+105*i;rect(dx,510-h,67,h,['#72e7bf','#f8ca71','#a6adff'][i]);label(String(n),dx+33,500-h,23);label(names[i],dx+33,548,20);});return true;
 }
 if(kind==='integer-line'||kind==='coordinate'){
  line(815,y,1180,y);if(kind==='coordinate'){line(x,240,x,540);for(let k=-3;k<=3;k++){line(x+k*45,y-5,x+k*45,y+5);line(x-5,y+k*45,x+5,y+k*45);}dot(x+135,y-90,12,gold);label('(3, 2)',x+100,y-110,22);}
  else {for(let k=-5;k<=5;k++){const dx=x+k*33;line(dx,y-10,dx,y+10);label(String(k),dx,y+42,22);}if(title==='Adding integers'){const n=-2+5*Math.min(1,p*2);dot(x+n*33,y,12,gold);}else dot(x-2*33,y,12,gold);label('Left: smaller · right: greater',x,550,22);}
  return true;
 }
 if(kind==='circle'){circle(x,y,125);line(x,y,x+125,y,mint);dot(x,y);label('radius',x+62,y-15);label('Centre O',x,550);return true;}
 if(kind==='symmetry'||kind==='rotation'){
  c.save();c.translate(x,y);if(kind==='rotation')c.rotate(Math.floor(p*4)*Math.PI/2);
  c.strokeStyle=mint;c.lineWidth=5;c.strokeRect(-100,-100,200,200);line(-100,0,100,0,gold);line(0,-100,0,100,gold);line(-100,-100,100,100);line(-100,100,100,-100);c.restore();label('Square: 4 symmetry axes',x,550,23);return true;
 }
 if(kind==='venn'){circle(x-65,y,120,mint);circle(x+65,y,120,gold);label('A',x-100,y-85);label('B',x+100,y-85);label('1, 2',x-105,y);label('3',x,y);label('4',x+105,y);return true;}
 if(kind==='matrix'){label('2 × 3 matrix (example)',x,285,28);[1,2,3,4,5,6].forEach((n,i)=>{const dx=910+(i%3)*85,dy=360+Math.floor(i/3)*80;rect(dx-30,dy-35,60,60,'#526482');label(String(n),dx,dy+5,30);});return true;}
 if(kind==='water-cycle'){for(const [i,t] of ['Evaporation','Condensation','Precipitation','Collection'].entries()){const dx=x+Math.cos(-Math.PI/2+i*Math.PI/2)*125,dy=y+Math.sin(-Math.PI/2+i*Math.PI/2)*105;dot(dx,dy,44,mint);c.fillStyle='#102839';c.font='bold 14px Arial';c.textAlign='center';c.fillText(t,dx,dy+5,85);c.textAlign='start';}circle(x,y,75,gold);return true;}
 if(kind==='magnet'){rect(820,350,175,84,'#e66577');rect(995,350,175,84,'#4d9bee');label('N',905,403,30);label('S',1085,403,30);label('Magnetic poles',x,530);return true;}
 if(kind==='sequence'&&title==='Look for repetition'){[2,4,6,8].forEach((n,i)=>{dot(850+96*i,390,35,mint);label(String(n),850+96*i,400,27);});label('Sample pattern: add 2',x,550,23);return true;}
 // Unsupported diagrams deliberately use the lesson's own key point, not an unrelated picture.
 return false;
}
