import type {Row, Story} from '../founder/bulk-engine';
import {fromStory,type SessionLesson,type Step} from './studio-engine.ts';
export const CLASS_TARGET_SECONDS=600;
// Estimates use a conservative classroom pacing baseline, not a promise of audio duration.
export function wordCount(text:string){return text.trim().split(/\s+/u).filter(Boolean).length;}
export function classTiming(lesson:SessionLesson){
 const words=lesson.steps.reduce((sum,s)=>sum+wordCount(s.text),0);
 const narrationSeconds=Math.ceil(words/125*60);
 const practiceSeconds=lesson.steps.reduce((sum,s)=>sum+(s.activitySeconds??(s.check?45:0)),0);
 return {words,narrationSeconds,practiceSeconds,totalSeconds:narrationSeconds+practiceSeconds};
}
export const minutes=(seconds:number)=>Math.max(1,Math.ceil(seconds/60));
/** Add authentic active learning to short prepared lessons, never stretch audio or insert silence. */
export function fullStudyPlan(lesson:SessionLesson):SessionLesson {
 if(lesson.origin==='AI draft'||lesson.origin==='Your notes'||classTiming(lesson).totalSeconds>=600)return lesson;
 const steps:Step[]=lesson.steps.map(s=>({...s,activitySeconds:s.check?60:undefined}));
 const notes=lesson.notes;
 // Retrieve concepts without looking, then compare with the exact prepared explanation.
 const candidates=notes.sections.filter(s=>s.body.trim().length>25);
 const existing=new Set(steps.flatMap(s=>s.check?[s.check.question]:[]));
 const questions=notes.practice.filter(p=>!existing.has(p.question));
 for(const p of questions)steps.push({title:'Independent practice',text:'Try this question without looking at your notes. Write your reasoning, then compare it with the model answer. If you get stuck, ask your teacher for a hint.',points:[p.question],check:{question:p.question,answer:p.answer},activitySeconds:60});
 for(const [i,n] of candidates.entries()){
  if(classTiming({...lesson,steps}).totalSeconds>=600)break;
  steps.push({title:'Recall & apply: '+n.title,text:'Close the explanation in your mind. Tell me the rule in your own words, and make one new example. Compare it with the prepared concept below only after you attempt it.',points:['Recall the key idea.','Create an original example.','Explain why your example fits.'],check:{question:'Explain '+n.title+' in your own words. Give an example.',answer:n.body},activitySeconds:Math.min(150,120+10*i)});
 }
 if(classTiming({...lesson,steps}).totalSeconds<600&&candidates.length){
  const seconds=Math.min(240,Math.max(120,600-classTiming({...lesson,steps}).totalSeconds));
  steps.push({title:'Connect the ideas',text:'Now make a mini revision sheet. Choose two concepts from the chapter. For each, write a definition, a useful example and a mistake to avoid. Explain how the concepts are related. Compare with the model notes, and ask about what is still unclear.',points:['Two key ideas','Two examples','One mistake to avoid'],check:{question:'Make and explain your own mini revision sheet for this topic.',answer:notes.sections.map(n=>n.title+': '+n.body).join('\n\n')},activitySeconds:seconds});
 }
 return {...lesson,steps,kind:'study plan'};
}
export type LessonPart={title:string;points:string[];narration:string;check:{question:string;answer:string}};
export function validatePart(raw:string):LessonPart[]{
 const cleaned=raw.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'');
 const x=JSON.parse(cleaned);if(!Array.isArray(x)||x.length!==3)throw Error('Expected three detailed teaching segments.');
 for(const s of x){if(!s||typeof s.title!=='string'||s.title.length<3||s.title.length>160||typeof s.narration!=='string'||wordCount(s.narration)<95||wordCount(s.narration)>250||s.narration.length>3200||!Array.isArray(s.points)||s.points.length<1||s.points.length>4||s.points.some((p:unknown)=>typeof p!=='string'||p.length>300)||typeof s.check?.question!=='string'||s.check.question.length<5||s.check.question.length>300||typeof s.check?.answer!=='string'||s.check.answer.length<3||s.check.answer.length>1000)throw Error('A lesson segment lacks a detailed explanation, example or practice.');}
 return x.map(s=>({title:s.title,points:s.points,narration:s.narration,check:{question:s.check.question,answer:s.check.answer}}));
}
export function assembleFull(row:Row,parts:LessonPart[]):SessionLesson{
 if(parts.length!==12||new Set(parts.map(p=>p.title.trim().toLowerCase())).size!==12||new Set(parts.map(p=>p.narration.trim())).size!==12)throw Error('Full lesson needs twelve distinct teaching segments.');
 const story:Story={title:row.topic,scenes:parts.map(p=>({title:p.title,points:p.points,narration:p.narration})),study:{summary:'AI-generated full chapter study draft. Verify facts and textbook coverage.',sections:parts.map(p=>({title:p.title,body:p.points.join('\n')+'\n'+p.narration})),practice:parts.map(p=>p.check)}};
 const lesson=fromStory(story,'AI draft');
 if(classTiming(lesson).words<1250)throw Error('Draft narration is too short for the 10-minute teaching target. Please retry.');
 return {...lesson,kind:'full script'};
}
export const lessonPhases=[
 'Open with an everyday hook and explain prerequisites. Establish the first major concept and model an example.',
 'Teach the next three distinct core concepts in detail. For calculations, solve step by step. For literature, use only the provided source; otherwise teach title-based skills and explicitly acknowledge missing actual text.',
 'Teach additional important concepts or applications. Include a new worked example, a misconception and how to correct it. Do not repeat earlier segments.',
 'Complete remaining concepts, a challenging worked application, and a concise exam-style recap with practice. Do not repeat previous explanations.'
];
/** A source-based classroom when no model is available. Only use text explicitly supplied by the learner. */
export function lessonFromNotes(row:Row,raw:string):SessionLesson{
 const text=raw.trim();if(wordCount(text)<250||text.length>32000)throw Error('Paste at least 250 words of your own or licensed chapter notes (up to 32,000 characters).');
 const words=text.split(/\s+/u);const chunks:string[]=[];for(let i=0;i<words.length;i+=125)chunks.push(words.slice(i,i+125).join(' '));
 const steps:Step[]=chunks.map((body,i)=>({title:'Source section '+(i+1),text:body,points:['Read or listen to this part of your supplied notes.'],check:{question:'Summarize this section in your own words, then explain one example or key fact.',answer:body},activitySeconds:90}));
 const notes={summary:'Study session created locally from learner-provided notes. Not a verified NOVA chapter or AI explanation.',sections:chunks.map((body,i)=>({title:'Source section '+(i+1),body})),practice:steps.map(s=>({question:s.check!.question+' (Section '+(steps.indexOf(s)+1)+')',answer:s.check!.answer}))};
 return {title:row.topic,origin:'Your notes',kind:'study plan',steps,notes};
}
