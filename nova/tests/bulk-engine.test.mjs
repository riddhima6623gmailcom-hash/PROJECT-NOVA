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
