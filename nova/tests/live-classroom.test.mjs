import test from 'node:test';
import assert from 'node:assert/strict';
import {teachers,lessons,answerQuestion,notesFor,teachingBeats,practiceFeedback} from '../app/live-classroom/lesson-engine.ts';
import {spokenHindi} from '../app/live-classroom/spoken-hindi.ts';
const l=lessons[0],s=l.scenes[0];
test('four selectable teachers, four coherent chapters and valid practice questions',()=>{
 assert.equal(teachers.length,4);assert.equal(teachers.filter(t=>t.gender==='female').length,2);
 assert.equal(lessons.length,4);for(const lesson of lessons)for(const scene of lesson.scenes){assert.ok(scene.teaching&&scene.example&&scene.takeaway);assert.ok(scene.correct>=0&&scene.correct<scene.options.length);}
});
test('local mathematics answers are correct and handle invalid denominators',()=>{
 for(const [q,result] of [['1/2+1/4','3/4'],['2/3 - 1/6','1/2'],['2/3*3/4','1/2'],['1/2÷1/4','2'],['१/२+१/४','3/4']]){
  const r=answerQuestion(q,l,s);assert.equal(r.covered,true);assert.ok(r.example.endsWith('= '+result),q);
 }
 assert.match(answerQuestion('1/0 + 2/3',l,s).text,/Zero/);
 assert.equal(answerQuestion('60 degrees',l,s).example,'60° → acute');
 assert.match(answerQuestion('factors of 24',l,s).text,/1, 2, 3, 4, 6, 8, 12, 24/);
 assert.match(answerQuestion('is 11 prime',l,s).text,/prime है/);
});
test('unhandled questions are not falsely answered and notes cover visited sections only',()=>{
 assert.equal(answerQuestion('tell me about black holes',l,s).covered,false);
 const notes=notesFor(l,[0,2],1,2);assert.match(notes,/Equal parts/);assert.match(notes,/Equivalent fractions/);assert.doesNotMatch(notes,/Adding fractions/);assert.match(notes,/1 \/ 2/);
});

test('enhanced Hindi audio accepts all prepared narration, feedback and alternative examples',()=>{
 const allowed=new Set(` !"'(),-.?ँंःअआइईउऊऋऍएऐऑओऔकखगघङचछजझञटठडढणतथदधनऩपफबभमयरऱलवशषसह़ािीुूृॄॅेैॉोौ्।–—‘’“”`);
 for(const lesson of lessons)for(const scene of lesson.scenes)for(const text of [scene.teaching,scene.feedback,answerQuestion('another example',lesson,scene).text]){
  const h=spokenHindi(text);assert.ok([...h].every(c=>allowed.has(c)),scene.title);
 }
 const calculated=answerQuestion('1/2 + 1/4',l,s);assert.ok(!/[A-Za-z0-9]/.test(spokenHindi(calculated.text)));
});

test('each of the 13 sections teaches through a relatable hook, concept and worked example',()=>{
 let count=0;
 for(const lesson of lessons)for(const scene of lesson.scenes){
  const beats=teachingBeats(scene);assert.equal(beats.length,3,scene.title);
  for(const b of beats){assert.ok(b.text.length>100,scene.title);assert.ok(b.equation);assert.doesNotThrow(()=>spokenHindi(b.text));count++;}
  assert.equal(new Set(beats.map(x=>x.text)).size,3);
  for(let i=0;i<scene.options.length;i++){
   assert.ok(practiceFeedback(scene,i).length>40);assert.doesNotThrow(()=>spokenHindi(practiceFeedback(scene,i)));
  }
 }
 assert.equal(count,39);
});
test('multi-step questions are exact, contextual, and explain how the answer was reached',()=>{
 for(const [q,result] of [['1/2+1/4+1/8','7/8'],['2*(1/2+1/4)','3/2'],['3/4 of 24','18'],['add 2/3 and 3/5','19/15'],['HCF of 12 and 18','6'],['LCM of 12 and 18','36'],['simplify 12/18','2/3']]){
  const r=answerQuestion(q,l,s);assert.ok(r.covered&&r.example.endsWith('= '+result),q);assert.ok(r.steps.length>=2,q);assert.doesNotThrow(()=>spokenHindi(r.text));
  const follow=answerQuestion('why?',l,s,r);assert.equal(follow.example,r.example);assert.ok(follow.text.includes(r.steps[0]),q);
 }
 assert.equal(answerQuestion('compare 2/3 and 3/5',l,s).example,'2/3 > 3/5');
 assert.equal(answerQuestion('next number in pattern 2,4,8,16',l,s).example,'2 → 4 → 8 → 16 → 32');
 assert.equal(answerQuestion('why does a bird fly',l,s).covered,false);
});
