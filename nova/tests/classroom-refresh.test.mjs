import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {classroomSpeechChunks} from '../app/live-classroom/voice-plan.ts';
import {spokenHindi} from '../app/live-classroom/spoken-hindi.ts';
import {hindiSegments} from '../app/founder/indic-hindi.ts';
import {plantMasterclass} from '../app/live-classroom/plant-masterclass.ts';
import {plantVisuals,plantVisualDescriptions,drawPlantVisual} from '../app/live-classroom/plant-visuals.ts';
const page=readFileSync(new URL('../app/live-classroom/page.tsx',import.meta.url),'utf8');
const css=readFileSync(new URL('../app/live-classroom/theatre.css',import.meta.url),'utf8');
test('short speech chunks preserve decimal numbers, exact words and sentence order',()=>{
 const text='3.14 का meaning क्या है? चलो एक example देखते हैं। 2.5 + 3.5 = 6.';
 const chunks=classroomSpeechChunks(text,35);
 assert.ok(chunks.length>1);
 assert.equal(chunks.join(' '),text);
 assert.ok(chunks.every(c=>c.length<=35));
 assert.equal(classroomSpeechChunks('   ').length,0);
});
test('all twelve revised plant scenes are accepted by the native Hindi model without unknown words',()=>{
 const story=plantMasterclass({subject:'Science',topic:'Life Processes in Plants'});
 assert.equal(story.scenes.length,12);
 for(const scene of story.scenes){const chunks=classroomSpeechChunks(scene.narration);assert.ok(chunks.length>1,scene.title);for(const part of chunks)assert.ok(hindiSegments(spokenHindi(part)).length,scene.title);}
 assert.match(story.scenes[4].narration,/sunlight food नहीं है/);
 assert.match(spokenHindi('1000 और 2.5'),/वन थाउजंड/);
});
test('plant diagrams cover each scene, provide distinct accessible descriptions and draw successfully',()=>{
 const story=plantMasterclass({subject:'Science',topic:'Life Processes in Plants'});
 assert.deepEqual(story.scenes.map(s=>s.visual),plantVisuals);
 assert.equal(new Set(Object.values(plantVisualDescriptions)).size,12);
 const actions=[];
 const ctx=new Proxy({},{get:(_,key)=>()=>actions.push(key),set:()=>true});
 for(const kind of plantVisuals){actions.length=0;assert.ok(drawPlantVisual(ctx,kind,1));assert.ok(actions.includes('fillText'),kind);assert.ok(actions.length>10,kind);}
 assert.equal(drawPlantVisual(ctx,'not-a-plant-visual',1),false);
});
test('board explanation is open by default; collapsed doubts sit before direct notes',()=>{
 assert.match(page,/<ReadAlong text=\{teachingText\}/);
 assert.doesNotMatch(page,/<details className="ns-board-transcript"/);
 assert.match(page,/<details className="ns-doubt-drawer" open=\{doubtsOpen\}/);
 assert.match(page,/href="#chapter-notes"/);
 assert.match(page,/onEnded=\{\(\)=>\{if\(audioToken.current===audioEpoch.current\)\{Speaking\(false\);audioContinuation.current\(\);/);
 assert.match(css,/#100d24/);
 assert.match(page,/data-theme=\{theme\}/);
});
test('all core study pages read the saved NOVA theme and retain their own routes',()=>{
 for(const route of ['learn','ask','quiz','focus']){
  const source=readFileSync(new URL('../app/'+route+'/page.tsx',import.meta.url),'utf8');
  assert.match(source,/const siteTheme=useNovaTheme\(\)/);
  assert.match(source,/<main data-theme=\{siteTheme\}/);
 }
});
