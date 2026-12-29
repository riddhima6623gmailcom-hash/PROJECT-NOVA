import type { Row, Story, StudyNotes } from './bulk-engine';
export function notesFor(story:Story):StudyNotes{
  const n=story.study;
  if(n&&typeof n.summary==='string'&&Array.isArray(n.sections)&&n.sections.length&&Array.isArray(n.practice)&&n.sections.every(s=>typeof s.title==='string'&&typeof s.body==='string')&&n.practice.every(q=>typeof q.question==='string'&&typeof q.answer==='string'))return n;
  return {summary:'Revision outline from the reviewed lesson storyboard.',sections:story.scenes.map(s=>({title:s.title,body:s.points.join('\n')})),practice:[]};
}
const escape=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
export function notesHtml(row:Row,story:Story):string{
  const n=notesFor(story);
  return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>'+escape(story.title)+' — NOVA Notes</title><style>body{max-width:760px;margin:40px auto;padding:24px;font:17px/1.65 system-ui,sans-serif;color:#17213c}h1{line-height:1.2;color:#30225c}h2{border-bottom:2px solid #d4d9e8;padding-bottom:5px}article{break-inside:avoid;margin-bottom:22px}p{white-space:pre-wrap}small{color:#525c78}footer{margin-top:32px;border-top:1px solid #ccd}button{padding:10px 18px}@media print{body{margin:0;padding:12px}button{display:none}}</style><small>NOVA Video Academy · Class '+row.grade+' · '+escape(row.subject)+'</small><h1>'+escape(story.title)+'</h1><p>'+escape(n.summary)+'</p><button onclick="window.print()">Print / Save as PDF</button><h2>Study notes</h2>'+n.sections.map(x=>'<article><h3>'+escape(x.title)+'</h3><p>'+escape(x.body)+'</p></article>').join('')+(n.practice.length?'<h2>Practice questions</h2>'+n.practice.map((x,i)=>'<article><b>'+ (i+1)+'. '+escape(x.question)+'</b><p>Answer: '+escape(x.answer)+'</p></article>').join(''):'')+'<footer>Riddhima Joshi · NOVA · Founder-reviewed learning material</footer></html>';
}

export type SubjectNoteEntry={id:string;title:string;notes:StudyNotes};
export function subjectNotesHtml(grade:number,subject:string,entries:SubjectNoteEntry[],missing:string[],publishedOnly=false):string {
  const sections=entries.map((e,i)=>'<article><small>Lesson '+(i+1)+'</small><h2>'+escape(e.title)+'</h2><p>'+escape(e.notes.summary)+'</p>'+e.notes.sections.map(n=>'<h3>'+escape(n.title)+'</h3><p>'+escape(n.body)+'</p>').join('')+(e.notes.practice.length?'<h3>Practice &amp; answers</h3>'+e.notes.practice.map((q,k)=>'<p><b>'+(k+1)+'. '+escape(q.question)+'</b>\n'+escape(q.answer)+'</p>').join(''):'')+'</article>').join('');
  const coverage=publishedOnly?'Includes notes from currently published lessons only. This is not a full syllabus guarantee.':entries.length+' lessons with notes; '+missing.length+' topics still need notes. Drafts require founder review.';
  return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>'+escape(subject)+' — NOVA Class '+grade+' Revision Notes</title><style>body{max-width:820px;margin:30px auto;padding:24px;font:16px/1.6 system-ui,sans-serif;color:#16223a}h1{color:#30225c}h2{border-bottom:2px solid #d4d9e8}article{break-before:auto;page-break-inside:auto;margin:30px 0}h2,h3{break-after:avoid}p{white-space:pre-wrap}small{color:#52627a}button{padding:10px 18px}@media print{body{margin:0;padding:0}button{display:none}}</style><small>NOVA VIDEO ACADEMY · CLASS '+grade+'</small><h1>'+escape(subject)+' — Revision Notes</h1><p>'+escape(coverage)+'</p><button onclick="window.print()">Print / Save as PDF</button>'+sections+(missing.length?'<h2>Topics without notes yet</h2><ul>'+missing.map(t=>'<li>'+escape(t)+'</li>').join('')+'</ul>':'')+'<footer>NOVA · Riddhima Joshi</footer></html>';
}

import englishNotes from './class6-english-notes.json';
const class6EnglishNotes=englishNotes as Record<string,{title:string;notes:StudyNotes}>;
export function englishRevisionNotes(row:Pick<Row,'id'|'grade'|'subject'>):StudyNotes|undefined {
  return row.grade===6&&row.subject==='English'?class6EnglishNotes[row.id]?.notes:undefined;
}
export const class6EnglishEntries:SubjectNoteEntry[]=Object.entries(class6EnglishNotes).map(([id,entry])=>({id,...entry}));
