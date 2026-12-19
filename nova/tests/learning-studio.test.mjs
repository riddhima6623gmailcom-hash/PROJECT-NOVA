import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {schoolMath} from '../app/live-classroom/school-math.ts';
import {miniGrammar} from '../app/live-classroom/grammar-studio.ts';
import {miniScience} from '../app/live-classroom/science-studio.ts';
import {mathFor,fromStory,localAnswer,validateGenerated,validateAnswer,lessonNotesText} from '../app/live-classroom/studio-engine.ts';
const grammar=JSON.parse(fs.readFileSync(new URL('../app/founder/grammar-catalog.json',import.meta.url),'utf8'));
const syllabus=JSON.parse(fs.readFileSync(new URL('../app/founder/syllabus-data.json',import.meta.url),'utf8'));
const rows=syllabus.groups.flatMap(([grade,subject,book,board,topics])=>topics.map(([saved,chapter,title])=>({grade,subject,book,board,chapter,topic:title||chapter,id:saved||[grade,subject,title||chapter].join('-'),source:''})));
test('real original grammar classes for every grade except grade 6 which has existing original lessons',()=>{
 const ready=grammar.filter(r=>miniGrammar(r));assert.equal(ready.length,33);
 for(const grade of [1,2,3,4,5,7,8,9,10,11,12])for(const subject of ['Hindi','Gujarati','Sanskrit'])assert.ok(ready.some(r=>r.grade===grade&&r.subject===subject));
 for(const row of ready){const lesson=fromStory(miniGrammar(row));assert.equal(lesson.steps.length,3);assert.ok(lesson.steps.some(s=>s.check));assert.ok(lessonNotesText(row,lesson).includes(lesson.notes.practice[0].answer));}
});
test('science, EVS and computer mini-classes match catalogue topics',()=>{
 const ready=rows.filter(r=>miniScience(r));assert.ok(ready.length>=14,ready.length);assert.equal(new Set(ready.map(r=>r.grade)).size,12);for(const r of ready)assert.ok(miniScience(r).study.practice[0].answer);
});
test('expanded school solver: equation, arithmetic, percent, geometry and no solution',()=>{
 for(const [q,answer] of [['solve 2x+3=11','x = 4'],['solve 3x-5=2x+8','x = 13'],['15% of 240','36'],['mean of 5,10,15','10'],['square root of 144','√144 = 12'],['area of a rectangle length 8 cm width 5 cm','40 cm squared'],['perimeter of square side 6 cm','24 cm'],['2^5','32']])assert.equal(schoolMath(q).example,answer,q);
 assert.match(schoolMath('solve x+1=x+2').summary,/No solution/);assert.equal(schoolMath('what is the largest planet?'),undefined);assert.match(schoolMath('0^0').summary,/not defined/);
});
test('context-aware maths, actual grammar notes, and unhandled questions',()=>{
 const row=rows.find(r=>r.grade===6&&r.topic.includes('Part 1: Equal parts'));
 const session=mathFor(row);assert.ok(session.steps.length>=7);const step=session.steps[0];const a=localAnswer('1/2+1/4+1/8',row,session,step);assert.equal(a.example,'1/2+1/4+1/8 = 7/8');assert.ok(localAnswer('why?',row,session,step,{question:'1/2+1/4+1/8',answer:a}).steps.length>=2);
 assert.equal(localAnswer('tell me about black holes',row,session,step),undefined);
 const r=grammar.find(r=>r.id==='grammar-hi-03-01'),l=fromStory(miniGrammar(r));assert.equal(localAnswer(l.notes.practice[0].question,r,l,l.steps[0]).summary,l.notes.practice[0].answer);
});
test('AI responses validate structure and do not masquerade as approved video',()=>{
 assert.throws(()=>validateGenerated('{"title":"Sample","scenes":[]}'));assert.throws(()=>validateAnswer('bad'));
 const scenes=Array.from({length:3},(_,i)=>({title:'Step '+i,points:['Example'],narration:'Original educational explanation with a worked example and a question for the student.',graphic:{main:{evil:'no'}}}));
 const lesson=validateGenerated(JSON.stringify({title:'Sample',scenes,study:{summary:'Practice',sections:[{title:'Key idea',body:'Concept'}],practice:[{question:'Q1',answer:'A1'},{question:'Q2',answer:'A2'}]}}));assert.equal(lesson.origin,'AI draft');assert.equal(lesson.steps[0].graphic,undefined);assert.equal(lesson.steps.filter(s=>s.check).length,2);
 assert.equal(validateAnswer(JSON.stringify({summary:'A clear answer with a correct explanation.',steps:['First step'],followUp:'Try again.'})).source,'Device AI');
});
