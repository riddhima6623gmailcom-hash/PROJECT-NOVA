import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {hindiSegments,encodeTokens,vocosWave,wavPCM} from '../app/founder/indic-hindi.ts';
import {checkLength,likelyFull,isFullDuration,LessonLengthError,spokenWords,pendingReadyRows} from '../app/founder/lesson-length.ts';
import story from '../app/founder/full-beyond-earth.json' with {type:'json'};
import {validateStory} from '../app/founder/bulk-engine.ts';
test('Native Hindi input preserves words and punctuation, rejects untranslated numbers and Roman characters',()=>{
 assert.deepEqual(hindiSegments('नमस्ते बच्चों।  आज सीखते हैं।'),['नमस्ते बच्चों।','आज सीखते हैं।']);
 assert.throws(()=>hindiSegments('पृथ्वी 365 दिन'),/Unsupported character|Unsupported character/i);
 assert.throws(()=>hindiSegments('Hello'));
 assert.equal(encodeTokens('अ').length,3);
 assert.equal(encodeTokens('अ')[0],0n);
});
test('Vocoder inverse FFT and WAV header preserve length and finite PCM',()=>{
 const frames=3,r=new Float32Array(frames*513),im=new Float32Array(r.length);
 r[0]=1024;r[1]=1024;r[2]=1024;
 const a=vocosWave(r,im,frames);
 assert.equal(a.length,(frames-1)*256);
 assert.ok(a.every(Number.isFinite));
 assert.ok(a.some(x=>x>0));
 const w=new DataView(wavPCM([a]));assert.equal(w.getUint32(24,true),24000);
 assert.equal(w.getUint32(40,true),2*(a.length+2400));
 const sentenceWav=new DataView(wavPCM([a,a],['प्रश्न?', 'उत्तर।']));
 assert.equal(sentenceWav.getUint32(40,true),2*(2*a.length+6720+2400));
});
test('Full lessons use real duration; short revisions are separately permitted',()=>{
 for(const seconds of [420,450,480])assert.ok(isFullDuration(seconds));
 for(const seconds of [419,481,120])assert.throws(()=>checkLength(seconds,'full'),LessonLengthError);
 checkLength(120,'revision');
 assert.ok(likelyFull(story));
 assert.ok(spokenWords(story)>950);
});
test('Beyond Earth has eleven original Hindi scenes, matching audio files and complete lesson notes',()=>{
 assert.equal(validateStory(story).scenes.length,11);
 assert.ok(story.study.sections.length>=6);
 assert.ok(story.study.practice.length>=6);
 story.scenes.forEach((s,i)=>{assert.ok(hindiSegments(s.narration).length>0);const file=new URL('../public/cinema/full-beyond-earth/scene-'+String(i).padStart(2,'0')+'.mp3',import.meta.url);assert.ok(fs.statSync(file).size>10000);});
});

import {createHash} from 'node:crypto';
import manifest from '../app/founder/full-film-manifest.json' with {type:'json'};
test('Completed 7–8 minute movie reassembles exactly from verified parts',()=>{
 const pieces=manifest.parts.map(part=>{
  const b=fs.readFileSync(new URL('../public'+part.path,import.meta.url));
  assert.equal(b.length,part.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),part.sha256);return b;
 });
 const b=Buffer.concat(pieces);assert.equal(b.length,manifest.bytes);
 assert.equal(createHash('sha256').update(b).digest('hex'),manifest.sha256);
 assert.equal(b.subarray(4,8).toString(),'ftyp');assert.ok(isFullDuration(manifest.durationSeconds));
});


test('Initial signed-in factory render accepts a ready prebuilt lesson without a local draft',()=>{
 const row={id:'class6-Science-Beyond Earth',grade:6,subject:'Science',chapter:'Beyond Earth',topic:'Beyond Earth',source:''};
 assert.ok(likelyFull(story)); // catalog includes this full script before IndexedDB opens
 assert.deepEqual(pendingReadyRows([row],{}),[row]);
 assert.deepEqual(pendingReadyRows([row],{[row.id]:{story}}),[row]);
 assert.deepEqual(pendingReadyRows([row],{[row.id]:{story,video:new Blob(['film'])}}),[]);
});
