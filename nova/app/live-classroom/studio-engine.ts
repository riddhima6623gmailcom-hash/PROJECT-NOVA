import type {PublicReference} from './public-reference.ts';
import {advancedMath} from './advanced-math.ts';
import {schoolKnowledge} from './school-knowledge.ts';
import {conceptAnswer} from './concept-answer.ts';
import {sequenceAnswer,extraMath,expressionAnswer} from './quick-math.ts';
import {schoolMath} from './school-math.ts';
import type {Row,Story,StudyNotes} from '../founder/bulk-engine';
import {lessons,teachingBeats,answerQuestion,practiceFeedback,type Scene,type Lesson,type TutorReply,type BoardKind} from './lesson-engine.ts';
export type Check={question:string;options?:string[];correct?:number;answer:string;feedback?:string[]};
export type Step={title:string;text:string;points:string[];activitySeconds?:number;visual?:string;values?:number[];symbol?:string;graphic?:{main?:string;detail?:string};check?:Check;math?:{lesson:Lesson;scene:Scene}};
export type SessionLesson={title:string;steps:Step[];notes:StudyNotes;origin:'NOVA'|'AI draft'|'Your notes'|'Public reference';references?:PublicReference[];kind:'guided'|'full script'|'study plan'};
export type Answer={conceptId?:string;summary:string;steps:string[];example?:string;visual?:{kind:BoardKind;values:number[];symbol?:string};followUp:string;source:'NOVA'|'Device AI'|'No verified answer'|'Public reference';references?:PublicReference[]};
export function mathFor(row:Row):SessionLesson|undefined{
 if(row.grade!==6||row.subject!=='Mathematics')return;
 const id=row.topic==='Lines and Angles'?'angles':row.topic==='Patterns in Mathematics'?'patterns':row.topic==='Prime Time'?'prime':row.topic.includes('Part 1: Equal parts')?'fractions':row.topic.includes('Part 3: Equivalent fractions')?'fractions':row.topic.includes('Part 5: Adding fractions')?'fractions':'';
 const lesson=lessons.find(l=>l.id===id);if(!lesson)return;
 let scenes=lesson.scenes;
 if(id==='fractions'){if(row.topic.includes('Part 1'))scenes=scenes.slice(0,2);else if(row.topic.includes('Part 3'))scenes=[scenes[2]];else if(row.topic.includes('Part 5'))scenes=[scenes[3]];}
 const steps=scenes.flatMap(scene=>teachingBeats(scene).map((b,i,all)=>({title:b.title,text:b.text,points:[b.equation],visual:b.visual||scene.visual,values:b.values||scene.values,symbol:b.symbol,math:{lesson,scene},check:i===all.length-1?{question:scene.question,options:scene.options,correct:scene.correct,answer:scene.options[scene.correct],feedback:scene.options.map((_,n)=>practiceFeedback(scene,n))}:undefined})));
 if(id==='fractions'&&row.topic.includes('Part 1'))steps.push({title:'Proper, improper and mixed fractions',text:'सोचो कि एक पिज्जा के चार बराबर टुकड़े हैं। तीन टुकड़े यानी 3/4, पूरे से कम, proper fraction। पाँच चौथाई यानी 5/4, यह एक पूरे और एक चौथाई के बराबर है। इसे mixed number में 1 1/4 लिखते हैं। ऊपर का नंबर नीचे से बड़ा या बराबर हो तो improper fraction होता है।',points:['3/4 < 1; 5/4 = 1 1/4'],visual:'fraction',values:[3,4],symbol:undefined,math:{lesson,scene:lesson.scenes[0]},check:{question:'Which fraction is improper?',options:['1/4','5/4','3/8'],correct:1,answer:'5/4',feedback:['1/4 is less than one whole. Try again.','Correct! 5 is greater than 4, so 5/4 is improper.','3/8 is less than one whole. Try again.']}});
 return {title:row.topic,steps,notes:{summary:lesson.name+' — focused concept class',sections:steps.map(s=>({title:s.title,body:s.text+'\n'+s.points.join('\n')})),practice:steps.flatMap(s=>s.check?[{question:s.check.question,answer:s.check.answer}]:[])},origin:'NOVA',kind:'guided'};
}
export function fromStory(story:Story,origin:SessionLesson['origin']='NOVA'):SessionLesson{
 const notes:StudyNotes=story.study&&Array.isArray(story.study.sections)&&Array.isArray(story.study.practice)?story.study:{summary:story.title,sections:story.scenes.map(s=>({title:s.title,body:s.points.join('\n')+'\n'+s.narration})),practice:[]};
 const checkpoints=new Map<number,typeof notes.practice[number]>();
 notes.practice.slice(0,story.scenes.length).forEach((p,i,a)=>checkpoints.set(Math.max(0,Math.ceil((i+1)*story.scenes.length/a.length)-1),p));
 const steps:Step[]=story.scenes.map((s,i)=>({...s,text:s.narration,title:s.title,points:s.points,graphic:(s as typeof s & {graphic?:Step['graphic']}).graphic,check:checkpoints.get(i)}));
 return {title:story.title,steps,notes,origin,kind:story.scenes.length>=10?'full script':'guided'};
}
function normalized(s:string){return s.normalize('NFKC').toLowerCase().replace(/[\p{P}\p{S}]/gu,' ').replace(/\s+/g,' ').trim();}
const stop=new Set('what why how when where is are do does i you it me explain about tell the a an of in on to and or for this that please ka ki ke ko hai kya h kyu kyun kaise aur batao samjhao समझाओ क्या क्यों कैसे है हैं यह वह के का की को में और बताओ कैसे'.split(' '));
function tokens(s:string){return [...new Set(normalized(s).split(' ').filter(w=>w.length>=2&&!stop.has(w)))];}
function score(query:string,source:string){const q=tokens(query),a=new Set(tokens(source));return q.length?q.filter(w=>a.has(w)).length/q.length:0;}
function asAnswer(r:TutorReply):Answer{
 return {summary:r.text,steps:r.steps||[],example:r.example,visual:r.visual,followUp:r.followUp||'Try a similar question or ask why this works.',source:r.covered?'NOVA':'No verified answer'};
}
/** Deterministic math and exact notes-based answers. No external request, no invented answer. */
export function localAnswer(q:string,row:Row,lesson:SessionLesson,step:Step,previous?:{question:string;answer:Answer}):Answer|undefined{
 const text=q.trim();if(!text)return;
 const k=normalized(text);
 const shared=schoolKnowledge(text,row.subject,row.grade,previous?.answer);if(shared)return shared;
 if(/^(why|how|kyu|kyun|kaise|क्यों|कैसे|ye kaise|explain that|not clear)$/.test(k)&&previous&&previous.answer.source!=='No verified answer'){
  if(previous.answer.steps.length)return {...previous.answer,summary:'Chalo, ek-ek step ko dobara samajhte hain. '+previous.answer.summary,followUp:'Which step still feels unclear?'};
 }
 const mathSubject=row.subject==='Mathematics'||row.subject==='Applied Mathematics';
 if(/\d/.test(text)){const advanced=advancedMath(text);if(advanced)return advanced;}
 if(mathSubject||/\d+\s*[,;]\s*\d+.*\?/.test(text)){const sequence=sequenceAnswer(text);if(sequence)return sequence;}
 if(mathSubject||/^[\d\s().+*/^×÷−-]+[?]?$/u.test(text)){
  const extra=extraMath(text);if(extra)return extra;
  const school=/^(?:solve |calculate |evaluate )?\s*-\d+(?:\.\d+)?\s*\^/i.test(text)?undefined:schoolMath(text);if(school)return school;
  const calculation=expressionAnswer(text);if(calculation)return calculation;
  const math=step.math;const fallback=math||{lesson:lessons[0],scene:lessons[0].scenes[0]};
  // Context-dependent Class 6 lesson replies must not answer for another chapter.
  const contextual=/^(why|how|explain again|repeat|again|explain|another example|give me a hint|give another example|hint|answer|what is the answer|not clear|i don t understand|samajh nhi aaya|samajh nahi aaya)$/.test(k);
  if(math||!contextual&&/\d/.test(text)){const r=answerQuestion(text,fallback.lesson,fallback.scene);if(r.covered)return asAnswer(r);}
 }
 if(/^(hi|hello|hey|namaste|नमस्ते)$/.test(k))return {summary:'Hey! Ready to learn '+row.topic+'? Ask me a question or press Start teaching.',steps:[],followUp:'What would you like to understand first?',source:'NOVA'};
 if(/^(explain again|repeat|simpler|explain simply|not clear|samajh nhi aaya|samajh nahi aaya|explain this|explain)$/.test(k))return {summary:step.text,steps:step.points,followUp:'Tell me the exact word or line that feels difficult. I will look for an explanation.',source:'NOVA'};
 if(/^(another example|give another example|example|give me an example)$/.test(k)){const example=step.check||lesson.notes.practice.find(p=>p.question!==previous?.question);if(example)return {summary:'Let’s work on a related example: '+example.question,steps:[example.answer],followUp:'Can you explain the method in your own words?',source:'NOVA'};}
 if(/^(give me a hint|hint|clue)$/.test(k)&&step.check)return {summary:'Look at the concept on the board first: '+step.points.join(' · '),steps:[],followUp:'Now try the question in your own words.',source:'NOVA'};
 if(/^(answer|what is the answer|show answer)$/.test(k)&&step.check)return {summary:step.check.answer,steps:[step.check.question],followUp:'Try explaining the rule yourself.',source:'NOVA'};
 const practice=lesson.notes.practice.find(p=>normalized(p.question)===k);if(practice)return {summary:practice.answer,steps:[],followUp:'Try the next question without looking.',source:'NOVA'};
 // Only return a passage if all meaningful query words appear in its heading,
 // or a substantial phrase is actually present. Label the passage as notes, not an AI solve.
 const definition=conceptAnswer(text,row.subject);if(definition)return definition;
 const matches=lesson.notes.sections.map(n=>({n,rank:score(text,n.title),body:score(text,n.body)})).filter(x=>x.rank===1||tokens(text).length>=3&&x.body===1).sort((a,b)=>b.rank-a.rank||b.body-a.body);
 if(matches.length&&tokens(text).length){const n=matches[0].n;return {summary:n.body,steps:[n.title],followUp:'This is the matching lesson explanation. Want to try a question from this concept?',source:'NOVA'};}
 return;
}
export function validateGenerated(raw:string):SessionLesson{
 const cleaned=raw.trim().replace(/^\x60\x60\x60(?:json)?\s*/i,'').replace(/\s*\x60\x60\x60$/,'');
 const x=JSON.parse(cleaned) as {title?:unknown;scenes?:unknown;study?:unknown};
 if(typeof x.title!=='string'||!x.title.trim()||x.title.length>200||!Array.isArray(x.scenes)||x.scenes.length<3||x.scenes.length>8)throw Error('AI lesson was incomplete.');
 for(const s of x.scenes){if(!s||typeof s.title!=='string'||s.title.length>180||typeof s.narration!=='string'||s.narration.length<70||s.narration.length>1800||!Array.isArray(s.points)||s.points.length<1||s.points.length>5||s.points.some((p:unknown)=>typeof p!=='string'||p.length>500))throw Error('AI lesson format was incomplete.');}
 const study=x.study as StudyNotes|undefined;if(!study||typeof study.summary!=='string'||study.summary.length>1000||!Array.isArray(study.sections)||!study.sections.length||study.sections.length>10||study.sections.some(s=>!s||typeof s.title!=='string'||typeof s.body!=='string'||s.body.length>2000)||!Array.isArray(study.practice)||study.practice.length<2||study.practice.length>8||study.practice.some(p=>!p||typeof p.question!=='string'||typeof p.answer!=='string'||p.question.length>500||p.answer.length>1000))throw Error('AI lesson notes and practice were incomplete.');
 return fromStory({title:x.title,scenes:x.scenes.map(s=>({title:s.title,points:s.points,narration:s.narration})),study},'AI draft');
}
export function validateAnswer(raw:string):Answer{
 let x:Partial<Answer>;
 try{x=JSON.parse(raw.trim().replace(/^\x60\x60\x60(?:json)?\s*/i,'').replace(/\s*\x60\x60\x60$/,''));}catch{throw Error('AI answer was incomplete. Please rephrase your question.');}
 if(typeof x.summary!=='string'||x.summary.length<15||x.summary.length>2500||!Array.isArray(x.steps)||x.steps.length>8||!x.steps.every(s=>typeof s==='string'&&s.length<900)||typeof x.followUp!=='string'||x.followUp.length>400)throw Error('AI answer format was incomplete. Try a shorter question.');
 return {summary:x.summary,steps:x.steps,example:typeof x.example==='string'?x.example.slice(0,500):undefined,followUp:x.followUp,source:'Device AI'};
}
export function lessonNotesText(row:Row,lesson:SessionLesson){return ['NOVA • Class '+row.grade+' • '+row.subject,lesson.title,lesson.origin==='AI draft'?'AI-generated study draft — verify with textbook.':lesson.origin==='Your notes'?'Learner-provided notes — not a verified NOVA lesson.':lesson.origin==='Public reference'?'Public reference excerpt: '+(lesson.references||[]).map(r=>r.url+' (CC BY-SA 4.0)').join('; '):'',lesson.notes.summary,...lesson.notes.sections.flatMap(n=>['\n'+n.title,n.body]),'\nPractice & answers',...lesson.notes.practice.flatMap(p=>[p.question,p.answer])].join('\n');}
export function noAnswer():Answer{return {summary:'I don’t have a reliable answer for that exact question yet. Let’s try a simpler question, a recognised public reference, or free local AI.',steps:[],followUp:'Try a definition, reason, example, comparison or calculation. Share the exact textbook question if needed.',source:'No verified answer'};}

/** Look up an exact chapter/section or exercise across the prepared catalogue.
 * Never treat a vague partial match as an answer to a different question.
 */
export function courseAnswer(q:string,row:Row,catalog:Row[],prepared:Map<string,SessionLesson>):Answer|undefined{
 const key=normalized(q).replace(/^(?:what (?:is|are) (?:the |a |an )?|define |explain |tell me about |describe |meaning of )/u,'').replace(/ (?:kya hai|kya hote hain|kya hota hai|क्या है|क्या हैं|definition|meaning)$/u,'').trim();
 if(key.length<3||/^(?:why|how|example|answer|explain|hint|again|not clear)$/.test(key))return;
 const exact=normalized(q);const ranked=catalog.filter(r=>r.id!==row.id&&prepared.has(r.id)).sort((a,b)=>Number(b.subject===row.subject)-Number(a.subject===row.subject)||Math.abs(a.grade-row.grade)-Math.abs(b.grade-row.grade));
 for(const r of ranked){
  const lesson=prepared.get(r.id)!;
  if(lesson.origin!=='NOVA')continue;
  const p=lesson.notes.practice.find(p=>normalized(p.question)===exact);
  const n=lesson.notes.sections.find(n=>normalized(n.title)===key);
  const chapter=normalized(r.topic)===key||normalized(r.chapter)===key;
  if(!p&&!n&&!chapter)continue;
  const note=n||lesson.notes.sections[0];if(!p&&!note)continue;
  return {summary:p?p.answer:note!.body,steps:['From Class '+r.grade+' '+r.subject+' · '+r.topic],followUp:'Ask for an example, or open that chapter to study the complete prepared notes.',source:'NOVA'};
 }
 return;
}
