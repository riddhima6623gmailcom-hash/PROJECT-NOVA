/** Original classroom diagrams. Each board represents a different concept,
 * with explicit labels, rather than showing an unrelated decorative image. */
export const plantVisuals=['plant-overview','plant-roots','plant-transport','plant-chlorophyll','plant-photosynthesis','plant-stomata','plant-respiration','plant-storage','plant-experiment','plant-pollination','plant-ecosystem','plant-drought'] as const;
export type PlantVisual=typeof plantVisuals[number];
export const plantVisualDescriptions:Record<PlantVisual,string>={
 'plant-overview':'Root, stem and leaves: water enters at the roots and moves toward the leaves.',
 'plant-roots':'Root hairs enlarge the area touching water and soil.',
 'plant-transport':'Blue arrows represent water moving through xylem; violet arrows represent sugar transport through phloem.',
 'plant-chlorophyll':'Sunlight reaches a green leaf; chlorophyll absorbs light energy.',
 'plant-photosynthesis':'Light, carbon dioxide and water enter the process; sugar and oxygen are products.',
 'plant-stomata':'Two guard cells surround a pore for gas exchange; water vapour can escape.',
 'plant-respiration':'Both day and night, plant cells respire. Photosynthesis requires light.',
 'plant-storage':'Potato tubers are modified stems; carrots are storage roots.',
 'plant-experiment':'Two similar plants receive the same water; only light differs.',
 'plant-pollination':'Pollen moves from anther to stigma; fertilisation is a later process.',
 'plant-ecosystem':'A plant, caterpillar and bird illustrate energy transfer; decomposers return nutrients.',
 'plant-drought':'Dry soil reduces water absorption; partially closed stomata can reduce water loss.'
};
export function drawPlantVisual(c:CanvasRenderingContext2D,kind:string,p:number):boolean{
 if(!plantVisuals.includes(kind as PlantVisual))return false;
 const ink='#e9e5ff',muted='#bcb4e2',green='#79e3b3',blue='#86c9ff',gold='#ffd58a',purple='#c4b5fd';
 const line=(x:number,y:number,u:number,v:number,color=ink,w=3)=>{c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();};
 const text=(s:string,x:number,y:number,size=17,color=ink)=>{c.fillStyle=color;c.font='600 '+size+'px system-ui, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y,465);};
 const dot=(x:number,y:number,r:number,col:string)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
 const oval=(x:number,y:number,rx:number,ry:number,col:string,angle=0)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);c.fill();};
 const arrow=(x:number,y:number,u:number,v:number,col=blue)=>{const ox=x+(u-x)*p,oy=y+(v-y)*p,a=Math.atan2(v-y,u-x);line(x,y,ox,oy,col,3);line(ox,oy,ox-11*Math.cos(a-.52),oy-11*Math.sin(a-.52),col,3);line(ox,oy,ox-11*Math.cos(a+.52),oy-11*Math.sin(a+.52),col,3);};
 const box=(s:string,x:number,y:number,w:number,col:string)=>{c.fillStyle='#302951';c.beginPath();c.roundRect(x-w/2,y-23,w,46,12);c.fill();text(s,x,y,16,col);};
 const plant=(x:number,y:number,scale=1)=>{c.save();c.translate(x,y);c.scale(scale,scale);line(0,65,0,-90,green,10);oval(-32,-48,43,19,green,.55);oval(33,-18,43,19,green,-.55);oval(23,-83,35,17,green,-.5);line(0,60,-43,121,gold,4);line(0,60,43,121,gold,4);line(0,60,0,132,gold,5);line(-22,92,-52,104,gold,2);line(22,92,53,105,gold,2);c.restore();};
 const sun=(x:number,y:number)=>{dot(x,y,25,gold);for(let i=0;i<8;i++){const a=i*Math.PI/4;line(x+33*Math.cos(a),y+33*Math.sin(a),x+42*Math.cos(a),y+42*Math.sin(a),gold,3);}};
 c.fillStyle='#211a39';c.fillRect(0,0,500,440);
 if(kind==='plant-overview'||kind==='plant-drought'||kind==='plant-transport'){
  line(48,280,452,280,'#a58d79',3);plant(250,215,1.12);
  if(kind==='plant-transport'){arrow(240,319,240,140,blue);arrow(267,151,267,313,purple);text('Xylem: water',116,175,19,blue);text('Phloem: sugars',384,235,19,purple);}
  else if(kind==='plant-drought'){text('Dry soil',250,370,19,gold);arrow(118,329,201,329,blue);text('Less water',103,302,15,blue);text('Water loss may fall',250,54,19,purple);}
  else{sun(76,73);arrow(103,105,177,142,gold);text('Leaves',382,138,19,green);line(315,148,352,138,green);text('Stem',382,220,19,green);line(260,218,347,220,green);text('Roots',380,337,19,gold);line(292,324,350,337,gold);text('Water + minerals',125,373,16,blue);arrow(116,345,205,330,blue);}
 }else if(kind==='plant-roots'){
  c.fillStyle='#7c604f';c.fillRect(40,100,420,245);line(250,55,250,330,gold,18);
  for(let i=0;i<6;i++){const y=127+i*32;line(250,y,148,y+15,gold,4);line(250,y+10,355,y+25,gold,4);dot(101,y,7,blue);arrow(115,y,151,y+14,blue);}
  text('Root hairs',250,70,21,gold);text('More contact with soil water',250,386,18,blue);
 }else if(kind==='plant-chlorophyll'){
  sun(83,93);arrow(111,127,184,170,gold);oval(278,215,141,75,green,-.28);line(152,254,397,173,'#21684e',5);for(let i=0;i<5;i++)line(199+i*35,239-i*11,185+i*47,189-i*10,'#21684e',3);
  text('Chlorophyll',278,320,23,green);text('Captures light energy',278,353,19,muted);
 }else if(kind==='plant-photosynthesis'){
  sun(250,58);arrow(250,105,250,160,gold);oval(250,213,90,43,green,-.13);text('Leaf',250,212,22,'#163a36');
  box('Carbon dioxide',92,140,158,blue);box('Water',92,285,130,blue);arrow(146,159,187,190,blue);arrow(147,267,189,234,blue);
  box('Oxygen',407,140,130,green);box('Sugars',407,285,130,purple);arrow(313,191,356,158,green);arrow(314,238,354,270,purple);
  text('Light energy → chemical energy',250,383,20,gold);
 }else if(kind==='plant-stomata'){
  oval(202,204,56,109,green,-.17);oval(298,204,56,109,green,.17);oval(250,204,22,80,'#211a39');text('Guard cells',250,70,22,green);arrow(250,20,250,115,blue);arrow(250,285,250,367,gold);text('Carbon dioxide in',117,35,15,blue);text('Water vapour out',250,397,18,gold);text('Pore',250,204,16,ink);
 }else if(kind==='plant-respiration'){
  sun(120,80);dot(380,80,24,purple);dot(390,69,23,'#211a39');plant(125,223,.65);plant(375,223,.65);
  text('Day',125,124,19,gold);text('Night',375,124,19,purple);
  text('Photosynthesis in light',125,348,16,green);text('No photosynthesis in dark',375,348,16,muted);
  box('Respiration happens in both',250,401,310,blue);
 }else if(kind==='plant-storage'){
  oval(139,215,76,49,'#d5aa71',-.2);for(const [x,y] of [[110,199],[157,221],[184,195]])dot(x,y,5,'#6a493f');c.fillStyle='#f5ad66';c.beginPath();c.moveTo(320,157);c.quadraticCurveTo(415,157,382,207);c.lineTo(348,308);c.lineTo(320,207);c.closePath();c.fill();line(350,155,323,106,green,7);line(350,155,379,106,green,7);
  text('Potato',139,106,23,gold);text('Carrot',356,78,23,green);box('Modified stem',139,350,180,purple);box('Storage root',356,350,180,purple);
 }else if(kind==='plant-experiment'){
  sun(128,66);box('Low light',375,66,145,muted);plant(125,221,.72);plant(375,221,.72);text('Same water',125,346,18,blue);text('Same water',375,346,18,blue);text('Change only light',250,402,21,gold);
 }else if(kind==='plant-pollination'){
  for(let i=0;i<5;i++){const a=i*2*Math.PI/5;oval(250+Math.cos(a)*71,205+Math.sin(a)*71,52,27,'#bfa1fa',a);}
  dot(250,205,31,gold);line(250,205,250,113,green,9);dot(250,113,13,green);dot(173,190,12,gold);arrow(175,176,236,119,gold);text('Anther',110,218,18,gold);text('Stigma',330,108,18,green);text('Pollen transfer',250,353,22,purple);text('Fertilisation happens later',250,389,17,muted);
 }else{
  plant(80,207,.55);for(let i=0;i<5;i++)dot(188+i*18,216+(i%2)*6,14,green);dot(196,198,10,green);oval(405,203,36,23,purple);dot(431,187,19,purple);line(446,187,465,193,gold,4);arrow(115,223,172,223,gold);arrow(283,219,357,219,gold);text('Plant',78,303,17,green);text('Caterpillar',233,303,17,green);text('Bird',404,303,17,purple);box('Decomposers return nutrients',250,371,330,blue);arrow(403,315,353,348,blue);arrow(150,348,90,315,blue);
 }
 return true;
}
