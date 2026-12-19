import test from 'node:test';
import assert from 'node:assert/strict';
import {teachers,lessons,answerQuestion,notesFor} from '../app/live-classroom/lesson-engine.ts';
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
