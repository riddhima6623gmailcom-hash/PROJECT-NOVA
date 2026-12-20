import test from 'node:test';
import assert from 'node:assert/strict';
import {schoolKnowledge,knowledgeTopics} from '../app/live-classroom/school-knowledge.ts';
import {presentAnswer,lessonNarration,containsHinglish} from '../app/live-classroom/hinglish-presentation.ts';
import {hinglishConcepts} from '../app/live-classroom/hinglish-knowledge.ts';
import {courseHinglish,hinglishCourseTitles} from '../app/live-classroom/hinglish-courses.ts';
import {localAnswer} from '../app/live-classroom/studio-engine.ts';
import {teachers} from '../app/live-classroom/lesson-engine.ts';
import {continuousTeacherSpeech} from '../app/live-classroom/voice-plan.ts';
import {spokenHindi} from '../app/live-classroom/spoken-hindi.ts';
const row={id:'test',grade:6,subject:'Science',chapter:'Diversity in the Living World',topic:'Diversity in the Living World',source:''};
const empty={title:row.topic,steps:[],notes:{summary:'',sections:[],practice:[]},kind:'guided',origin:'Your notes'};
const step={title:row.topic,text:'Unprepared lesson',points:[]};
test('all four teacher choices explain the reported plants doubt in actual Hinglish',()=>{
 for(const t of teachers){const a=presentAnswer('what are plants',localAnswer('what are plants',row,empty,step),'hinglish');assert.match(a.summary,/पौधे/);assert.match(a.summary,/Plants/);assert.match(a.steps[0],/photosynthesis/);assert.ok(a.example,t.name);assert.equal(a.source,'NOVA');}
});
test('concept reasoning, comparisons and exact pattern answers are retained',()=>{
 const q='why do plants need sunlight';const p=presentAnswer(q,schoolKnowledge(q,'Science',6),'hinglish');assert.match(p.summary,/energy/);assert.match(p.summary,/मिलती/);
 const compare='difference between plants and animals';const c=presentAnswer(compare,schoolKnowledge(compare,'Science',6),'hinglish');assert.equal(c.steps.length,2);assert.ok(c.steps.every(x=>/[\u0900-\u097f]/u.test(x)));
 const n='3,6,9,12,?,?';const orig=localAnswer(n,{...row,subject:'Mathematics'},empty,step);const a=presentAnswer(n,orig,'hinglish');assert.equal(a.example,orig.example);assert.match(a.example,/15/);assert.match(a.example,/18/);
});
test('school concept bank and course explanations are real Hinglish rather than labels',()=>{
 assert.ok(Object.keys(hinglishConcepts).length>=120);
 assert.ok(Object.values(hinglishConcepts).every(v=>Object.values(v).every(x=>x.length>5)));
 assert.ok(Object.keys(hinglishConcepts).every(id=>knowledgeTopics.some(t=>t.id===id)));
 assert.ok(hinglishCourseTitles.length>=100);
 assert.ok(hinglishCourseTitles.every(t=>courseHinglish(t).every(s=>containsHinglish(s))));
 assert.ok(containsHinglish(lessonNarration({title:'Temperature',text:'यदि तापमान बदलता है तो प्रश्न का उत्तर दो।',points:[]},row,'hinglish')));
});
test('mixed speech stays with one Hindi speaker, while Gujarati and English keep their language',()=>{
 const text='Plants यानी पौधे living things हैं। Roots पानी और minerals लेते हैं।';
 const parts=continuousTeacherSpeech(text);assert.ok(parts.length);assert.ok(parts.every(p=>p.lang==='hi-IN'));assert.match(parts[0].text,/प्लांट्स/);
 assert.ok(!/[A-Za-z]/.test(spokenHindi(text)));assert.equal(continuousTeacherSpeech('Plants are living organisms.')[0].lang,'en-IN');
 assert.equal(continuousTeacherSpeech('નામ અને સર્વનામ.')[0].lang,'gu-IN');
 assert.doesNotThrow(()=>spokenHindi('हेय! चलो एक छोटा example देखते हैं। तीन, छह, नौ, बारह। हर बार तीन जोड़ो। अब अगला number पंद्रह होगा।'));
});
