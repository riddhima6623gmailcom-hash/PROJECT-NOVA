export const overviewLayouts=['concept-map','process','comparison','worked-example','recap'] as const;
export type OverviewLayout=typeof overviewLayouts[number];
export function overviewLayout(value:unknown):OverviewLayout|undefined{
 return typeof value==='string'&&overviewLayouts.includes(value as OverviewLayout)?value as OverviewLayout:undefined;
}
type Scene={title:string;points:string[];visual?:string};
function words(c:CanvasRenderingContext2D,text:string,x:number,y:number,width:number,step:number,maxLines:number){
 const rows:string[]=[];let line='';
 for(const word of text.split(/\s+/)){
  if(line&&c.measureText(line+' '+word).width>width){rows.push(line);line=word;}else line+=(line?' ':'')+word;
 }
 if(line)rows.push(line);
 const visible=rows.slice(0,maxLines);
 if(rows.length>maxLines){let last=visible[maxLines-1];while(last.length>1&&c.measureText(last+'…').width>width)last=last.slice(0,-1);visible[maxLines-1]=last+'…';}
 visible.forEach((r,i)=>c.fillText(r,x,y+i*step,width));
 return visible.length;
}
function panel(c:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,fill:string,stroke:string){
 c.beginPath();c.roundRect(x,y,w,h,20);c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.lineWidth=2;c.stroke();
}
export function drawOverview(c:CanvasRenderingContext2D,scene:Scene,progress:number,accent:string):boolean{
 const layout=overviewLayout(scene.visual?.replace(/^overview:/,''));
 if(!scene.visual?.startsWith('overview:')||!layout)return false;
 const points=scene.points.slice(0,4);
 if(points.length<2)return false;
 const shown=Math.min(points.length-1,Math.floor(Math.max(0,progress)*points.length));
 const labels:Record<OverviewLayout,string>={'concept-map':'KEY CONNECTIONS','process':'HOW IT WORKS','comparison':'COMPARE THE IDEAS','worked-example':'WORK THROUGH IT','recap':'REMEMBER THESE'};
 c.fillStyle='#ede8ff';c.font='bold 17px Arial';c.fillText(labels[layout],51,228);
 const show=(j:number)=>.42+.58*Math.max(0,Math.min(1,progress*points.length-j+.25));
 const grid=layout==='comparison'||layout==='concept-map'||layout==='recap';
 if(grid){
  const columns=points.length===2?2:points.length===3?3:2;
  const rows=Math.ceil(points.length/columns),gap=20,cellW=(1176-gap*(columns-1))/columns,cellH=rows===1?245:160;
  if(layout==='concept-map'){c.strokeStyle=accent+'88';c.lineWidth=3;c.beginPath();for(let j=0;j<points.length;j++){const cx=52+(j%columns)*(cellW+gap)+cellW/2,cy=261+Math.floor(j/columns)*(cellH+gap)+14;c.moveTo(640,244);c.lineTo(cx,cy);}c.stroke();}
  points.forEach((point,j)=>{
   const x=52+j%columns*(cellW+gap),y=262+Math.floor(j/columns)*(cellH+gap);
   c.globalAlpha=show(j);
   panel(c,x,y,cellW,cellH,j===shown?'#e9e6ff':'#202c43',j===shown?accent:'#ffffff22');
   c.fillStyle=j===shown?'#45338e':accent;c.font='bold 18px Arial';
   c.fillText(layout==='comparison'?'IDEA '+(j+1):layout==='recap'?'TAKEAWAY '+(j+1):'CONNECTION '+(j+1),x+22,y+30);
   c.fillStyle=j===shown?'#171831':'#f7f4ff';c.font='bold 28px Arial';words(c,point,x+22,y+72,cellW-44,34,rows===1?5:3);
  });
 }else{
  const h=76,gap=13;
  points.forEach((point,j)=>{
   const x=74,y=250+j*(h+gap);
   c.globalAlpha=show(j);
   if(j>0){c.fillStyle=accent;c.fillRect(x+26,y-gap,3,gap);}
   panel(c,x,y,1125,h,j===shown?'#e9e6ff':'#202c43',j===shown?accent:'#ffffff22');
   c.beginPath();c.arc(x+29,y+h/2,21,0,Math.PI*2);c.fillStyle=j===shown?'#5a4098':accent;c.fill();
   c.fillStyle=j===shown?'#fff':'#15253b';c.font='bold 23px Arial';c.textAlign='center';c.fillText(String(j+1),x+29,y+h/2+8);c.textAlign='start';
   c.fillStyle=j===shown?'#171831':'#f3f2ff';c.font='bold 27px Arial';words(c,point,x+65,y+29,1030,31,2);
  });
 }
 c.globalAlpha=1;return true;
}
