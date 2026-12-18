import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { mergeRows,validateStory } from '../app/founder/bulk-engine.ts';
const catalog=JSON.parse(fs.readFileSync(new URL('../app/founder/bulk-catalog.json',import.meta.url),'utf8'));
test('Class 6 catalog starts with deduplicated rows covering multiple subjects',()=>{
 const rows=mergeRows([],catalog.rows);
 assert.equal(rows.length,catalog.rows.length);
 assert.ok(rows.every(r=>r.grade===6));
 assert.ok(new Set(rows.map(r=>r.subject)).size>=8);
 assert.equal(mergeRows(rows,[{...rows[0],id:rows[0].id.toUpperCase()}]).length,rows.length);
});
test('Both saved Fractions scripts validate',()=>{
 assert.equal(Object.keys(catalog.storyboards).length,2);
 for(const entry of Object.values(catalog.storyboards))assert.ok(validateStory(entry.story).scenes.length>10);
});
test('Grade 1 to 12 imports are accepted but malformed data rejected',()=>{
 const row={id:'test',grade:12,subject:'Math',chapter:'Algebra',topic:'Algebra',source:''};
 assert.equal(mergeRows([], [row])[0].grade,12);
 assert.throws(()=>mergeRows([], [{...row,grade:13}]));
 assert.throws(()=>validateStory({title:'x',scenes:[{title:'x',points:[],narration:''}]}));
});

test('Updated Fractions scripts have Devanagari narration and structured study notes',()=>{
 for(const entry of Object.values(catalog.storyboards)){
  const s=validateStory(entry.story);
  assert.ok(s.scenes.every(scene=>/[\u0900-\u097f]/.test(scene.narration)));
  assert.ok(s.study.sections.length>=4);
  assert.ok(s.study.practice.length>=3);
 }
});

import {readyPack} from '../app/founder/lesson-packs.ts';
const syllabus=JSON.parse(fs.readFileSync(new URL('../app/founder/syllabus-data.json',import.meta.url),'utf8'));
const expanded=syllabus.groups.flatMap(([grade,subject,book,board,list])=>list.map(([id,chapter,t,order])=>({id:id||'nova-'+grade+'-'+subject+'-'+book+'-'+(t||chapter),grade,subject,book,board,chapter,topic:t||chapter,order,source:'Test'})));
test('Built-in syllabus covers all twelve classes, preserves every old id and has no duplicate ids',()=>{
 assert.equal(mergeRows([],expanded).length,expanded.length);
 for(let g=1;g<=12;g++){assert.ok(expanded.filter(r=>r.grade===g).length>=40);assert.ok(expanded.some(r=>r.grade===g&&r.subject==='Mathematics'));}
 for(const old of catalog.rows)assert.ok(expanded.some(r=>r.id===old.id),old.id);
 for(const s of ['Physics','Chemistry','Biology','Business Studies','Accountancy','Economics','History','Geography','Political Science'])for(const g of [11,12])assert.ok(expanded.some(r=>r.grade===g&&r.subject===s));
});
test('Every grade has an original no-provider concept draft with Hindi narration, notes, and correct-format practice',()=>{
 for(let g=1;g<=12;g++)assert.ok(expanded.some(r=>r.grade===g&&readyPack(r)),String(g));
 for(const row of expanded){
  const story=readyPack(row);if(!story)continue;
  assert.ok(validateStory(story).scenes.length>=3,row.topic);
  assert.ok(story.scenes.every(scene=>/[\u0900-\u097f]/.test(scene.narration)));
  assert.ok(story.study.practice.length>=3);
 }
});
test('Every Class 6 core maths row has a seed or a free concept draft',()=>{
 for(const row of expanded.filter(r=>r.grade===6&&r.subject==='Mathematics'&&r.book==='Ganita Prakash'))assert.ok(catalog.storyboards[row.id]||readyPack(row),row.topic);
});
