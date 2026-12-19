import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {classTiming,fullStudyPlan,validatePart,assembleFull,lessonFromNotes} from '../app/live-classroom/full-class.ts';
import {fractionMasterclass} from '../app/live-classroom/fraction-masterclass.ts';
import {chapterPack} from '../app/live-classroom/chapter-packs.ts';
import {socialPack} from '../app/live-classroom/social-studio.ts';
import {fromStory,localAnswer} from '../app/live-classroom/studio-engine.ts';
import {readyPack} from '../app/founder/lesson-packs.ts';
import {miniScience} from '../app/live-classroom/science-studio.ts';
const syllabus=JSON.parse(fs.readFileSync(new URL('../app/founder/syllabus-data.json',import.meta.url),'utf8'));
const rows=syllabus.groups.flatMap(([grade,subject,book,board,topics])=>topics.map(([saved,chapter,title])=>({grade,subject,book,board,chapter,topic:title||chapter,id:saved||[grade,subject,title||chapter].join('-'),source:''})));
test('original masterclass has over ten minutes of estimated teaching, separate exercises and correct examples',()=>{
 const row=rows.find(r=>r.grade===6&&r.topic.includes('Part 1: Equal parts'));const l=fractionMasterclass(row);
 assert.ok(classTiming(l).narrationSeconds>=600);assert.equal(l.steps.length,14);assert.equal(l.notes.practice.length,14);assert.ok(l.notes.practice.some(p=>p.answer.includes('17/5')));assert.equal(localAnswer('solve 2x+3=11',row,l,l.steps[0]).example,'x = 4');
});
test('class 6 science and social science all catalogued topics have concept lessons',()=>{
 for(const sub of ['Science','Social Science']){
 const selected=rows.filter(r=>r.grade===6&&r.subject===sub);for(const row of selected){const pack=readyPack(row)||miniScience(row)||chapterPack(row)||socialPack(row);assert.ok(pack,row.topic);const l=fullStudyPlan(fromStory(pack));assert.ok(l.steps.some(s=>s.check),row.topic);assert.ok(classTiming(l).totalSeconds>=600,row.topic+': '+classTiming(l).totalSeconds);}
 }
});
test('original fractional-number-line lesson handles locations and intervals',()=>{
 const row=rows.find(r=>r.grade===6&&r.topic.includes('Part 2: Number line'));const l=fullStudyPlan(fromStory(chapterPack(row)));assert.ok(l.notes.practice[0].answer.includes('six ticks'));assert.ok(classTiming(l).totalSeconds>=600);
});
test('full drafts must contain 12 distinct segments, 1250 words and original practice',()=>{
 const part=Array.from({length:12},(_,i)=>({title:'Lesson concept '+i,points:['A key idea '+i],narration:Array.from({length:116},(_,n)=>'term'+i+'-'+n).join(' '),check:{question:'Explain concept '+i,answer:'Model answer '+i}}));
 assert.equal(validatePart(JSON.stringify(part.slice(0,3))).length,3);assert.throws(()=>validatePart(JSON.stringify([{title:'short'}])));assert.throws(()=>assembleFull(rows[0],part.slice(0,3)));assert.throws(()=>assembleFull(rows[0],Array(12).fill(part[0])));
 const l=assembleFull(rows[0],part);assert.equal(l.origin,'AI draft');assert.ok(classTiming(l).narrationSeconds>=600);
});
test('notes fallback never invents textbook facts or claims NOVA approval',()=>{
 assert.throws(()=>lessonFromNotes(rows[0],'too short'));const words=Array.from({length:300},(_,i)=>'provided'+i).join(' ');const l=lessonFromNotes(rows[0],words);assert.equal(l.origin,'Your notes');assert.equal(l.steps.map(s=>s.text).join(' '),words);assert.equal(l.steps.length,3);assert.ok(l.notes.practice.every(p=>p.answer.includes('provided')));
});
import {grammarExtension} from '../app/live-classroom/grammar-extension.ts';
import {miniGrammar} from '../app/live-classroom/grammar-studio.ts';
test('additional original grammar classes match 100+ catalogue entries with model answers',()=>{
 const rows=JSON.parse(fs.readFileSync(new URL('../app/founder/grammar-catalog.json',import.meta.url),'utf8'));const matches=rows.filter(r=>grammarExtension(r));assert.ok(matches.length>=110);assert.ok(matches.filter(r=>!miniGrammar(r)).length>=90);for(const row of matches){const l=fullStudyPlan(fromStory(grammarExtension(row)));assert.ok(l.notes.practice.length===2);assert.ok(classTiming(l).totalSeconds>=600,row.topic);assert.ok(l.notes.practice.every(q=>q.question&&q.answer));}
});
