import test from 'node:test';
import assert from 'node:assert/strict';
import {videoPrompt,parseVideoPart} from '../app/founder/video-prompt.ts';
const row={id:'test',grade:6,subject:'Science',chapter:'Plants',topic:'Parts of plants',book:'Curiosity',source:'Reference topic'};
test('Chapter prompt contains actual syllabus identity and four teaching phases',()=>{
 const full=videoPrompt(row);assert.match(full,/Parts of plants/);assert.match(full,/Curiosity/);assert.match(full,/10 minutes/);assert.match(full,/No avatar/);
 const a=videoPrompt(row,0),b=videoPrompt(row,2,['Roots']);assert.notEqual(a,b);assert.match(b,/Roots/);assert.match(b,/worked examples/);assert.match(b,/teaching segments in part 3/);
});
test('Draft scene validation rejects missing and short narration instead of publishing',()=>{
 assert.throws(()=>parseVideoPart('{"scenes":[]}'));
 assert.throws(()=>parseVideoPart(JSON.stringify({scenes:Array(3).fill({title:'Example',points:['One','Two'],narration:'नमस्ते',question:'Why?',answer:'Answer'})})),/too short/);
});
