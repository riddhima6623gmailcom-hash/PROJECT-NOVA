import test from 'node:test';
import assert from 'node:assert/strict';
import {subjectVideoRows,pendingSubjectVideos,runSubjectVideoQueue,QueueBlocked} from '../app/founder/subject-video-queue.ts';
import {drawOverview,overviewLayouts,overviewLayout} from '../app/founder/overview-visual.ts';
import {generateVideoDraft,parseVideoPart} from '../app/founder/video-prompt.ts';
const row=(id,grade=6,subject='Science',book='Curiosity',order=1)=>({id,grade,subject,book,order,chapter:id,topic:id,source:''});
const data=[row('later',6,'Science','Curiosity',2),row('first'),row('grammar',6,'Hindi'),row('older',7),row('extra',6,'Science','Other'),row('FIRST')];
test('two selected fields select only that class and subject, in book and chapter order',()=>{
 const rows=subjectVideoRows(data,6,'Science');assert.deepEqual(rows.map(r=>r.id),['first','later','extra']);
 assert.deepEqual(subjectVideoRows(data,7,'Science').map(r=>r.id),['older']);
 assert.deepEqual(subjectVideoRows(data,6,''),[]);
 assert.deepEqual(pendingSubjectVideos(rows,{first:{video:new Blob(['video'])},later:{published:true}}).map(r=>r.id),['extra']);
});
test('one Start processes every pending topic sequentially, reports actual completion and skips existing',async()=>{
 let active=0,maximum=0;const events=[],visited=[];
 const result=await runSubjectVideoQueue(subjectVideoRows(data,6,'Science'),{stopped:()=>false,update:item=>events.push(item),process:async(r)=>{active++;maximum=Math.max(maximum,active);visited.push(r.id);await Promise.resolve();active--;return r.id==='later'?'skipped':'saved';}});
 assert.equal(maximum,1);assert.deepEqual(visited,['first','later','extra']);assert.deepEqual(result,{saved:2,skipped:1,failed:0,remaining:0,paused:false,blocked:''});
 assert.deepEqual(events.map(e=>e.stage),['generating','saved','generating','skipped','generating','saved']);
});
test('pause and failures retain unfinished work; duplicate failures stop instead of wasting resources',async()=>{
 const rows=subjectVideoRows(data,6,'Science');let paused=false,events=[];
 let result=await runSubjectVideoQueue(rows,{stopped:()=>paused,update:item=>events.push(item),process:async()=>{paused=true;throw Error('Stopped');}});
 assert.equal(result.paused,true);assert.equal(result.remaining,3);assert.equal(events.at(-1).stage,'waiting');
 result=await runSubjectVideoQueue(rows,{stopped:()=>false,update:()=>{},process:async()=>{throw Error('Invalid scene');}});
 assert.equal(result.failed,2);assert.equal(result.remaining,1);
 result=await runSubjectVideoQueue(rows,{stopped:()=>false,update:()=>{},process:async()=>{throw new QueueBlocked('No local model');}});
 assert.equal(result.failed,1);assert.equal(result.remaining,2);assert.equal(result.blocked,'No local model');
});
test('all overview visual layouts draw real lesson points, reject unsupported layouts and keep old boards intact',()=>{
 const drawn=[];
 const ctx=new Proxy({measureText:s=>({width:s.length*13}),fillText:s=>drawn.push(s)},{get:(obj,k)=>obj[k]||(()=>{}),set:(obj,k,v)=>{obj[k]=v;return true;}});
 for(const layout of overviewLayouts){
  drawn.length=0;assert.equal(drawOverview(ctx,{title:'Lesson',points:['Light energy','Makes glucose'],visual:'overview:'+layout},.5,'#71e7bd'),true);
  assert.ok(drawn.includes('Light energy'));assert.ok(drawn.includes('Makes glucose'));
 }
 assert.equal(overviewLayout('external-url'),undefined);assert.equal(drawOverview(ctx,{points:['A','B'],visual:'plant-leaf'},.5,'#71e7bd'),false);
});
test('shared local model makes twelve scenes with distinct visual layouts, notes and questions without closing the queue session',async()=>{
 const text=Array(8).fill('आज हम इस बात को आसान तरीके से समझते हैं।').join(' ');
 let calls=0,destroyed=0;
 const session={prompt:async()=>JSON.stringify({scenes:[0,1,2].map(i=>({title:'Scene '+(calls*3+i),points:['Key idea','Worked example'],narration:text,layout:['concept-map','process','worked-example'][i],question:'Why?',answer:'Because of the concept.'}))}) ,destroy:()=>{destroyed++;}};
 const prompt=session.prompt;session.prompt=async()=>{const result=await prompt();calls++;return result;};
 const result=await generateVideoDraft(row('Plants'),()=>{},()=>false,session);
 assert.equal(calls,4);assert.equal(destroyed,0);assert.equal(result.scenes.length,12);assert.equal(result.study.practice.length,12);
 assert.equal(result.scenes[1].visual,'overview:process');
 assert.throws(()=>parseVideoPart('{"scenes":[]}'));
});
