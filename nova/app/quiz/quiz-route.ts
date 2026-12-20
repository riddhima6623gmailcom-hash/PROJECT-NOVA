export function safeGrade(value:unknown){const n=Number(value);return Number.isInteger(n)&&n>=1&&n<=12?n:6;}
export function quizPath(grade:unknown,topic?:string){const p=new URLSearchParams({grade:String(safeGrade(grade))});if(topic)p.set('topic',topic);return '/quiz?'+p;}
export function learningPath(grade:unknown,view?:string){const p=new URLSearchParams({grade:String(safeGrade(grade))});if(view)p.set('view',view);return '/learn?'+p;}
