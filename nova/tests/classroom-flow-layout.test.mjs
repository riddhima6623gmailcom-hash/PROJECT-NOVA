import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
const page=readFileSync(new URL('../app/live-classroom/page.tsx',import.meta.url),'utf8');
const css=readFileSync(new URL('../app/live-classroom/theatre.css',import.meta.url),'utf8');
test('Classroom board contains the talking portrait before the playback controls',()=>{
 const board=page.indexOf('ns-picture-board');
 const teacher=page.indexOf('ns-board-teacher',board);
 const dock=page.indexOf('ns-class-dock',board);
 assert.ok(board>=0&&teacher>board&&dock>teacher);
 assert.match(page.slice(teacher,dock),/teacherTile\(\)/);
 assert.match(page,/TalkingTeacher teacher=\{teacher\}/);
});
test('Doubt section is followed by notes in ordinary page flow',()=>{
 const doubts=page.lastIndexOf('teacherAside(true)');
 const notes=page.indexOf('id="chapter-notes"',doubts);
 const options=page.indexOf('ns-room-extras',notes);
 assert.ok(doubts>=0&&notes>doubts&&options>notes);
 assert.match(page.slice(notes,options),/<Notes notes=\{activeNotes\}/);
 assert.match(css,/\.ns-theatre-shell\.ns-in-room\{height:auto;min-height:100dvh;overflow:visible/);
 assert.match(css,/\.ns-room \.ns-sketch-layout\{display:flex;flex-direction:column/);
});
test('Mobile keeps the teacher within the board and classroom notes visible',()=>{
 assert.match(css,/\.ns-board-teacher\{width:104px;justify-self:end\}/);
 assert.match(css,/\.ns-room \.ns-picture-board\{grid-template-columns:minmax\(0,1fr\);/);
 assert.match(css,/\.ns-scroll-notes\{padding:15px\}/);
});
