import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {teachers} from '../app/live-classroom/lesson-engine.ts';
import {localAnswer,courseAnswer,fromStory} from '../app/live-classroom/studio-engine.ts';
import {schoolKnowledge,knowledgeTopics} from '../app/live-classroom/school-knowledge.ts';
import {grammarComplete} from '../app/live-classroom/grammar-complete.ts';
import {grammarExtension} from '../app/live-classroom/grammar-extension.ts';
import {miniGrammar} from '../app/live-classroom/grammar-studio.ts';
import {curriculumExtension} from '../app/live-classroom/curriculum-extension.ts';
import {plantMasterclass} from '../app/live-classroom/plant-masterclass.ts';
import {classTiming} from '../app/live-classroom/full-class.ts';
import {advancedMath} from '../app/live-classroom/advanced-math.ts';
import {doubtReference,fetchPublicReference} from '../app/live-classroom/public-reference.ts';
const row={id:'example',grade:6,subject:'Science',chapter:'Living things',topic:'Living things',source:''};
const empty={title:row.topic,steps:[],notes:{summary:'',sections:[],practice:[]},kind:'guided',origin:'Your notes'};
const step={title:row.topic,text:'Unprepared lesson',points:[]};
test('screenshot: plants question is solved without any prepared lesson or local AI, for all teacher choices',()=>{
 assert.equal(teachers.length,4);
 for(const teacher of teachers){const a=localAnswer('what are plants',row,empty,step);assert.match(a.summary,/Plants are living organisms/i,teacher.name);assert.equal(a.source,'NOVA');assert.ok(a.steps.length);assert.ok(a.example);}
});
test('plants, reasons, comparisons, definitions and contextual questions',()=>{
 const a=schoolKnowledge('what are plants','Science',6);
 assert.match(schoolKnowledge('why do plants need sunlight','Science',6).summary,/photosynthesis/i);
 assert.match(schoolKnowledge('what are roots','Science',6).summary,/anchor/i);
 assert.equal(schoolKnowledge('difference between plants and animals','Science',6).steps.length,2);
 assert.ok(schoolKnowledge('another example','Science',6,a).summary.length>20);
 assert.ok(schoolKnowledge('give me a question','Science',6,a).summary.length>5);
 assert.ok(schoolKnowledge('photosynthesis kya hai','Science',6));
 assert.ok(schoolKnowledge('what is democracy','Mathematics',6));
 assert.ok(schoolKnowledge('what is a noun','Science',6));
 assert.ok(schoolKnowledge('what is an algorithm','Hindi',6));
 assert.ok(knowledgeTopics.length>=120);
 assert.equal(schoolKnowledge('what is the exact ending of a book called unknown xyz','Science',6),undefined);
});
test('bounded polynomial and school calculation methods',()=>{
 for(const [q,result] of [['solve x²-5x+6=0','x = 2 or 3'],['solve 2(x+3)=14','x = 4'],['LCM of 12 and 18','36'],['factor x^2-9','(x − 3)(x + 3)'],['sin 30','1/2']])assert.ok(advancedMath(q).example.includes(result),q);
 assert.equal(advancedMath('solve eval(alert(1))=x'),undefined);
 assert.equal(advancedMath('factor x^4+2'),undefined);
});
test('all configured grammar catalogue topics have prepared concept notes or existing full scripts',()=>{
 const grammar=JSON.parse(fs.readFileSync(new URL('../app/founder/grammar-catalog.json',import.meta.url),'utf8'));
 const existing=JSON.parse(fs.readFileSync(new URL('../app/founder/grammar-lessons.json',import.meta.url),'utf8'));
 const ids=new Set(existing.map(r=>r.id));
 assert.equal(grammar.length,299);
 for(const r of grammar)assert.ok(ids.has(r.id)||miniGrammar(r)||grammarExtension(r)||grammarComplete(r),r.grade+' '+r.topic);
});
test('a full narrated plant masterclass exceeds the ten minute estimate, with independent practice',()=>{
 const r={...row,grade:7,topic:'Life Processes in Plants'};const story=plantMasterclass(r);assert.equal(story.scenes.length,12);assert.equal(story.study.practice.length,12);assert.ok(classTiming(fromStory(story)).narrationSeconds>=600);
 assert.ok(story.scenes.every(s=>/[\u0900-\u097f]/u.test(s.narration)));
});
test('catalogue packs and exact cross-lesson lookup, not unrelated guesses',()=>{
 const r={...row,id:'tissues',grade:9,topic:'Tissues in Action',chapter:'Tissues in Action'};
 const lesson=fromStory(curriculumExtension(r));assert.ok(lesson.notes.sections.length>=3);
 const answer=courseAnswer('What is Tissues in Action?',row,[r],new Map([[r.id,lesson]]));assert.match(answer.summary,/tissue/i);assert.match(answer.steps[0],/Class 9/);
 assert.equal(courseAnswer('why are sea unicorns green',row,[r],new Map([[r.id,lesson]])),undefined);
});
test('public reference restricts query to recognised school keywords and credits source',async()=>{
 assert.equal(doubtReference('my phone number is 1234567890 and what are planets',row),undefined);
 assert.equal(doubtReference('what is a made up unrecognised thing zzzz',row),undefined);
 const candidate=doubtReference('what is a volcano',row);assert.equal(candidate.title,'Volcano');
 const mock=async url=>{assert.ok(url.includes('titles=Volcano'));return {ok:true,json:async()=>({query:{pages:[{title:'Volcano',extract:'A volcano is an opening in the crust of a planet or other astronomical body that permits hot lava, volcanic ash and gases to escape from below its surface. Some volcanoes are active and others are dormant.',fullurl:'https://simple.wikipedia.org/wiki/Volcano'}]}})};};
 const ref=await fetchPublicReference(candidate,undefined,mock);assert.equal(ref.title,'Volcano');assert.match(ref.license,/by-sa/);
});
