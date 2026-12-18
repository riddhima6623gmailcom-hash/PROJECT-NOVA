import test from 'node:test';
import assert from 'node:assert/strict';
import { subjectNotesHtml,notesFor } from '../app/founder/study-notes.ts';
import { cinematicPilotRow,cinematicPilotStory } from '../app/founder/cinematic-pilot.ts';
import { validateStory } from '../app/founder/bulk-engine.ts';
test('Combined subject notes include topics, practice and transparent missing-coverage counts',()=>{
 const html=subjectNotesHtml(6,'Science',[{id:'one',title:'Earth <Moon>',notes:notesFor(cinematicPilotStory)}],['Exploring Magnets']);
 assert.ok(html.includes('1 lessons with notes; 1 topics still need notes'));
 assert.ok(html.includes('Earth &lt;Moon&gt;'));
 assert.ok(html.includes('What does Earth orbit?'));
 assert.ok(html.includes('Exploring Magnets'));
 assert.ok(html.includes('Print / Save as PDF'));
});
test('Student revision booklet does not claim completeness',()=>{
 const html=subjectNotesHtml(6,'Science',[],[],true);
 assert.ok(html.includes('currently published lessons only'));
 assert.ok(!html.includes('full syllabus guarantee')||html.includes('not a full syllabus guarantee'));
});
test('Cinematic pilot is a separate original preview, not a replacement for a full syllabus chapter',()=>{
 const s=validateStory(cinematicPilotStory);
 assert.equal(cinematicPilotRow.grade,6);assert.equal(cinematicPilotRow.subject,'Science');
 assert.ok(cinematicPilotRow.id.includes('demo'));
 assert.ok(s.study.summary.includes('not the complete'));
 assert.ok(s.scenes.every(x=>/[\u0900-\u097f]/.test(x.narration)));
});
