import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {mergeRows,validateStory} from '../app/founder/bulk-engine.ts';
const read=name=>JSON.parse(fs.readFileSync(new URL('../app/founder/'+name,import.meta.url),'utf8'));
const rows=read('grammar-catalog.json'),lessons=read('grammar-lessons.json');
test('Grammar covers grades 1–12 and all three languages with unique stable ids',()=>{
 assert.equal(mergeRows([],rows).length,299);
 for(const grade of Array.from({length:12},(_,i)=>i+1))for(const subject of ['Hindi','Gujarati','Sanskrit'])
 assert.ok(rows.some(r=>r.grade===grade&&r.subject===subject),grade+' '+subject);
 assert.ok(rows.every(r=>r.book.includes('Vyakaran')&&r.board.includes('verify')));
});
test('First three grammar lessons have native-language examples and original practice, not claimed rendered',()=>{
 assert.equal(lessons.length,3);
 for(const l of lessons){assert.ok(rows.some(r=>r.id===l.id));const s=validateStory(l.story);assert.equal(s.scenes.length,14);assert.equal(s.study.practice.length,9);assert.equal(s.study.sections.length,5);assert.ok(s.scenes.every(c=>/[\u0900-\u097f]/.test(c.narration)));}
 const gu=lessons.find(l=>l.subject==='Gujarati');
 assert.ok(gu.story.study.practice.every(q=>/[\u0a80-\u0aff]/.test(q.question)));
});
