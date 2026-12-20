export type ClassroomMode='class'|'video'|'notes';
export type ClassroomRoute={grade:number;topic?:string;mode:ClassroomMode};
function safeGrade(raw:unknown){
 const n=typeof raw==='number'?raw:Number(raw);
 return Number.isInteger(n)&&n>=1&&n<=12?n:6;
}
export function classroomPath(grade:unknown,topic?:string,mode:ClassroomMode='class'){
 const q=new URLSearchParams({grade:String(safeGrade(grade))});
 if(topic){q.set('topic',topic);if(mode!=='class')q.set('mode',mode);}
 return '/live-classroom?'+q.toString();
}
export function readClassroomRoute(search:string):ClassroomRoute{
 const q=new URLSearchParams(search),topic=q.get('topic')?.slice(0,600)||undefined,m=q.get('mode');
 return {grade:safeGrade(q.get('grade')),topic,mode:m==='video'||m==='notes'?m:'class'};
}
