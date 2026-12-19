import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {quickMath,sequenceAnswer,expressionAnswer} from '../app/live-classroom/quick-math.ts';
import {localAnswer,mathFor,fromStory} from '../app/live-classroom/studio-engine.ts';
import {speechPlan,preferredVoice} from '../app/live-classroom/voice-plan.ts';
import {mathExpansion} from '../app/live-classroom/math-expansion.ts';
import {fullStudyPlan,classTiming} from '../app/live-classroom/full-class.ts';
import {conceptAnswer} from '../app/live-classroom/concept-answer.ts';
const data=JSON.parse(fs.readFileSync(new URL('../app/founder/syllabus-data.json',import.meta.url),'utf8'));
const rows=data.groups.flatMap(([grade,subject,book,board,topics])=>topics.map(([id,chapter,title])=>({grade,subject,book,chapter,topic:title||chapter,id,source:''})));
test('screenshot regression: answer every blank and explain, including progression variants',()=>{
 const r=rows.find(r=>r.grade===6&&r.topic==='Patterns in Mathematics');
 const l=mathFor(r);let answer=localAnswer('3,6,9,12,?,?',r,l,l.steps[0]);
 assert.match(answer.summary,/15, 18/);assert.equal(answer.example,'3, 6, 9, 12, 15, 18');assert.ok(answer.steps.includes('12 + 3 = 15'));assert.ok(answer.steps.includes('15 + 3 = 18'));
 for(const [q,a] of [['2,4,8,16,?,?','2, 4, 8, 16, 32, 64'],['1,1,2,3,5,?,?','1, 1, 2, 3, 5, 8, 13'],['1,4,9,16,?,?','1, 4, 9, 16, 25, 36'],['3,?,9,12,?','3, 6, 9, 12, 15'],['10,7,4,1,?,?','10, 7, 4, 1, -2, -5']])assert.equal(sequenceAnswer(q).example,a);
 assert.equal(sequenceAnswer('1,4,11,23,42,?'),undefined);
});
test('arithmetic, fractions, conversions and statistics do not require AI',()=>{
 for(const [q,a] of [['1/2+1/4+1/8','1/2+1/4+1/8 = 7/8'],['(8+4)/3','(8+4)/3 = 4'],['2^3^2','2^3^2 = 512'],['7/0','Undefined'],['median of 7,2,9,4','5.5'],['12:18','2:3'],['3 km to m','3000 m'],['area of triangle base 8 cm height 5 cm','20 cm²']])assert.equal(quickMath(q).example,a,q);
 assert.equal(expressionAnswer('1+alert(1)'),undefined);
});
test('bilingual speech chooses native scripts, and never substitutes English for Hindi',()=>{
 const parts=speechPlan('Hey! चलो एक छोटा example देखते हैं। अब अगला number पंद्रह होगा।');
 assert.equal(parts[0].lang,'en-IN');assert.equal(parts[1].lang,'hi-IN');assert.match(parts[1].text,/एग्जाम्पल/);
 assert.equal(speechPlan('નામ અને સર્વનામ.')[0].lang,'gu-IN');
 const voices=[{lang:'en-IN',name:'English'},{lang:'hi-IN',name:'Basic Hindi'},{lang:'hi-IN',name:'Microsoft Swara Natural'}];
 assert.equal(preferredVoice(voices,'hi-IN','female').name,'Microsoft Swara Natural');assert.equal(preferredVoice(voices,'gu-IN','female'),undefined);
});
test('original concept lessons are matched only to intended catalogue classes',()=>{
 const ready=rows.filter(mathExpansion);assert.ok(ready.length>=50);
 for(const r of ready){const story=mathExpansion(r),l=fullStudyPlan(fromStory(story));assert.ok(classTiming(l).totalSeconds>=600,r.topic);assert.ok(story.study.practice.length===2);assert.ok(story.scenes.length===5);}
 assert.equal(mathExpansion({grade:1,subject:'Mathematics',topic:'Matrices'}),undefined);
});
test('cross-topic definitions cover varied subjects but reject uncertain or mismatched queries',()=>{
 assert.match(conceptAnswer('what is photosynthesis?','Science').summary,/light energy/);
 assert.match(conceptAnswer('संज्ञा क्या है?','Hindi').summary,/व्यक्ति/);
 assert.match(conceptAnswer('સર્વનામ શું છે?','Gujarati').summary,/નામની/);
 assert.equal(conceptAnswer('difference between gravity and friction','Science'),undefined);
 assert.equal(conceptAnswer('what is gravity?','Hindi'),undefined);
});
