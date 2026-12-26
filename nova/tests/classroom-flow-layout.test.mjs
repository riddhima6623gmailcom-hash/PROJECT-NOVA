import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {test} from 'node:test';
const page=readFileSync(new URL('../app/live-classroom/page.tsx',import.meta.url),'utf8');
const css=readFileSync(new URL('../app/live-classroom/recorded-classroom.css',import.meta.url),'utf8');
const founder=readFileSync(new URL('../app/founder/bulk-factory.tsx',import.meta.url),'utf8');
test('Recorded student video is first, doubts immediately after, then notes',()=>{
 const player=page.indexOf('className="rc-player"'),doubts=page.indexOf('className="rc-doubts'),notes=page.indexOf('id="chapter-notes"');
 assert.ok(player>=0&&doubts>player&&notes>doubts);
 assert.match(page,/controls playsInline preload="metadata"/);
 assert.doesNotMatch(page,/TalkingTeacher|createLocalTutor|videoPrompt|generateVideoDraft/);
 assert.match(page,/videoRef.current\?\.pause\(\)/);
 assert.match(css,/\.rc-wrap\{[^}]*flex-direction:column/);
});
test('Founder video generation requires review, and uses hidden chapter-specific prompt',()=>{
 assert.match(founder,/onClick=\{\(\)=>void startChapter\(row\)\}/);
 assert.match(founder,/generateVideoDraft\(row,N/);
 assert.match(founder,/renderStory\(canvas.current,row,story,ctx/);
 assert.match(founder,/if\(!draft.approved\|\|!draft.video\|\|busy\)return/);
 assert.match(founder,/A video for this chapter is already published/);
 assert.match(founder,/Upload finished video/);
});
test('Mobile player preserves aspect ratio and stacked doubts',()=>{
 assert.match(css,/\.rc-player\{[^}]*aspect-ratio:16\/9/);
 assert.match(css,/\.rc-ask\{flex-direction:column\}/);
});
