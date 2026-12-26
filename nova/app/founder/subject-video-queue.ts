import type {Draft,Row} from './bulk-engine.ts';
export type QueueStage='waiting'|'generating'|'saved'|'skipped'|'failed';
export type QueueItem={id:string;stage:QueueStage;detail?:string};
export function subjectVideoRows(rows:readonly Row[],grade:number,subject:string):Row[]{
 if(!subject)return [];
 const books=new Map<string,Row[]>();
 const seen=new Set<string>();
 for(const row of rows){
  if(row.grade!==grade||row.subject!==subject||seen.has(row.id.toLowerCase()))continue;
  seen.add(row.id.toLowerCase());
  const book=row.book||'Additional topics';
  const group=books.get(book)||[];group.push(row);books.set(book,group);
 }
 return [...books.values()].flatMap(group=>group.sort((a,b)=>(a.order??Number.MAX_SAFE_INTEGER)-(b.order??Number.MAX_SAFE_INTEGER)));
}
export function videoAlreadySaved(d?:Draft){return !!(d?.video||d?.published);}
export function pendingSubjectVideos(rows:readonly Row[],drafts:Record<string,Draft|undefined>){return rows.filter(row=>!videoAlreadySaved(drafts[row.id]));}
export class QueueBlocked extends Error{}
export async function runSubjectVideoQueue(
 rows:readonly Row[],
 options:{stopped:()=>boolean;process:(row:Row,index:number,total:number)=>Promise<'saved'|'skipped'>;update:(item:QueueItem)=>void},
){
 let saved=0,skipped=0,failed=0,consecutive=0,blocked='';
 for(let index=0;index<rows.length;index++){
  if(options.stopped())break;
  const row=rows[index];options.update({id:row.id,stage:'generating'});
  try{
   const result=await options.process(row,index,rows.length);
   if(result==='saved')saved++;else skipped++;
   consecutive=0;options.update({id:row.id,stage:result});
  }catch(error){
   const detail=error instanceof Error?error.message:String(error);
   if(options.stopped()){options.update({id:row.id,stage:'waiting',detail:'Paused — retry to resume.'});break;}
   failed++;consecutive++;options.update({id:row.id,stage:'failed',detail});
   if(error instanceof QueueBlocked||consecutive>=2){blocked=detail;break;}
  }
 }
 return {saved,skipped,failed,remaining:rows.length-saved-skipped-failed,paused:options.stopped(),blocked};
}
