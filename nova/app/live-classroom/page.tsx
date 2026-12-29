'use client';
import {useEffect,useMemo,useRef,useState,type FormEvent} from 'react';
import Link from 'next/link';
import {classroomPath,readClassroomRoute} from './classroom-route';
import {learningPath,quizPath} from '../quiz/quiz-route';
import {builtInRows} from '../founder/syllabus';
import {readyPack} from '../founder/lesson-packs';
import {originalScripts} from '../founder/starter-library';
import type {Row,StudyNotes} from '../founder/bulk-engine';
import {englishRevisionNotes} from '../founder/study-notes';
import {subjectIndex,subjectLabel,bookIndex} from '../components/syllabus-index';
import {grammarExtension} from './grammar-extension';
import {grammarComplete} from './grammar-complete';
import {curriculumExtension} from './curriculum-extension';
import {plantMasterclass} from './plant-masterclass';
import {miniGrammar} from './grammar-studio';
import {miniScience} from './science-studio';
import {fractionMasterclass} from './fraction-masterclass';
import {socialPack} from './social-studio';
import {chapterPack} from './chapter-packs';
import {mathExpansion} from './math-expansion';
import {mathFor,fromStory,localAnswer,noAnswer,type Answer} from './studio-engine';
import {answerAcademicQuestion} from '../ask/answer-engine';
import {presentAnswer} from './hinglish-presentation';
import {useNovaTheme} from '../learn/use-nova-theme';
import '../learn/learning.css';
import './recorded-classroom.css';

type Video={lesson_id:string;grade:number;subject:string;chapter:string;title:string;object_path:string;study_notes?:StudyNotes};
type Message={question:string;answer:Answer};
const api=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const validNotes=(n:StudyNotes|undefined):n is StudyNotes=>!!n&&typeof n.summary==='string'&&Array.isArray(n.sections)&&Array.isArray(n.practice)&&n.sections.every(s=>typeof s?.title==='string'&&typeof s?.body==='string')&&n.practice.every(p=>typeof p?.question==='string'&&typeof p?.answer==='string');
function prepared(row:Row){
 const math=fractionMasterclass(row)||mathFor(row);
 const story=plantMasterclass(row)||originalScripts[row.id]||readyPack(row)||miniGrammar(row)||grammarExtension(row)||grammarComplete(row)||miniScience(row)||chapterPack(row)||socialPack(row)||mathExpansion(row)||curriculumExtension(row);
 return math||(story?fromStory(story):undefined);
}
function downloadNotes(row:Row,notes:StudyNotes){
 const text=[row.topic,'Class '+row.grade+' · '+row.subject,notes.summary,...notes.sections.flatMap(s=>['\n'+s.title,s.body]),'\nPractice and answers',...notes.practice.flatMap(p=>[p.question,p.answer])].join('\n');
 const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='NOVA-'+row.topic.replace(/[^\p{L}\p{N}-]+/gu,'-')+'-notes.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
}
export default function RecordedClassroom(){
 const theme=useNovaTheme();
 const [route,Route]=useState(()=>readClassroomRoute('')),[videos,V]=useState<Video[]>([]),[loading,L]=useState(true),[error,E]=useState(''),[retry,R]=useState(0),[subject,S]=useState(''),[question,Q]=useState(''),[messages,M]=useState<Message[]>([]),[mediaError,ME]=useState(false);
 const videoRef=useRef<HTMLVideoElement>(null);
 useEffect(()=>{const read=()=>{Route(readClassroomRoute(location.search));S('');M([]);Q('');ME(false);};read();window.addEventListener('popstate',read);return()=>window.removeEventListener('popstate',read);},[]);
 useEffect(()=>{const controller=new AbortController();async function load(){
  L(true);E('');
  try{
   if(!api||!key)throw Error('Video library is not configured.');
   const query=api+'/rest/v1/nova_published_videos?select=lesson_id,grade,subject,chapter,title,object_path';
   const opts={headers:{apikey:key},signal:controller.signal};
   let res=await fetch(query+',study_notes',opts);if(res.status===400)res=await fetch(query,opts);
   if(!res.ok)throw Error('Could not load published videos. Try again.');
   const data=await res.json();if(!Array.isArray(data))throw Error('Invalid video library.');
   if(!controller.signal.aborted)V(data.filter((v:Video)=>v&&typeof v.lesson_id==='string'&&Number.isInteger(v.grade)&&v.grade>=1&&v.grade<=12&&typeof v.subject==='string'&&typeof v.chapter==='string'&&typeof v.title==='string'&&typeof v.object_path==='string'&&v.object_path.length>0));
  }catch(e){if(!controller.signal.aborted)E(e instanceof Error?e.message:String(e));}finally{if(!controller.signal.aborted)L(false);}
 }void load();return()=>controller.abort();},[retry]);
 const rows=useMemo(()=>{const ids=new Set(builtInRows.map(r=>r.id));return [...builtInRows,...videos.filter(v=>!ids.has(v.lesson_id)).map(v=>({id:v.lesson_id,grade:v.grade,subject:v.subject,chapter:v.chapter,topic:v.title,book:'Additional published lessons',source:''} as Row))];},[videos]);
 const selected=rows.find(r=>r.id===route.topic);
 const grade=selected?.grade||route.grade;
 const published=useMemo(()=>new Map(videos.map(v=>[v.lesson_id,v])),[videos]);
 const video=selected?published.get(selected.id):undefined;
 const session=useMemo(()=>selected?prepared(selected):undefined,[selected]);
 const preparedNotes=selected?englishRevisionNotes(selected):undefined;
 const notes=preparedNotes??(validNotes(video?.study_notes)?video.study_notes:session?.notes);
 const subjects=useMemo(()=>subjectIndex(rows,grade),[rows,grade]);
 const group=subjects.find(s=>s.name===subject);
 useEffect(()=>{if(route.mode==='notes'&&selected&&!loading){document.getElementById('chapter-notes')?.scrollIntoView({block:'start'});}},[route.mode,selected,loading]);
 const ask=(e:FormEvent)=>{e.preventDefault();if(!selected||!question.trim())return;videoRef.current?.pause();const q=question.trim().slice(0,1600),previous=messages.at(-1);let a=answerAcademicQuestion(q,selected.grade,selected.subject,previous?.answer);if(a.source==='No verified answer'&&session?.steps.length)a=localAnswer(q,selected,session,session.steps[0],previous)||noAnswer();M(old=>[...old,{question:q,answer:presentAnswer(q,a,'hinglish')}]);Q('');};
 return <main data-theme={theme} className="nl-root rc-root"><header className="rc-top"><Link href={learningPath(grade,route.mode==='notes'?'notes':'premium')}>{route.mode==='notes'?'← Revision notes':'← NOVA Premium'}</Link><strong>NOVA <span>{route.mode==='notes'?'Chapter notes':'Video Classroom'}</span></strong><Link href={learningPath(grade,'notes')}>Notes</Link></header>
 <div className="rc-wrap">{selected?<><div className="rc-heading"><div><p>Class {grade} · {subjectLabel(selected.subject)}</p><h1>{selected.topic}</h1></div><Link href={route.mode==='notes'?learningPath(grade,'notes'):learningPath(grade,'premium')}>All chapters</Link></div>
 {route.mode!=='notes'&&<section className="rc-player" aria-label="Chapter video">{video&&!mediaError?<video key={video.lesson_id+video.object_path} ref={videoRef} controls playsInline preload="metadata" onError={()=>ME(true)} src={api+'/storage/v1/object/public/nova-approved-videos/'+video.object_path.split('/').map(encodeURIComponent).join('/')}/>:<div className="rc-empty"><div className="rc-play-icon">▶</div><h2>{loading?'Checking video…':error?'Video library unavailable':mediaError?'Video could not play':'Video not published yet'}</h2><p>{error|| (mediaError?'Please retry.':loading?'':'You can still ask a doubt or revise available notes below.')}</p>{(error||mediaError)&&<button className="nl-primary" onClick={()=>{ME(false);R(n=>n+1);}}>Retry</button>}</div>}</section>}
 <section className="rc-doubts nl-panel" aria-label="Ask a doubt"><div className="rc-section-title"><h2>Ask a doubt</h2><Link href={'/ask?grade='+grade}>Open Ask NOVA →</Link></div>
 {messages.length>0&&<div className="rc-messages" aria-live="polite">{messages.map((m,i)=><article key={i}><p className="rc-question">{m.question}</p><div className="rc-answer"><strong>NOVA · {m.answer.source}</strong><p>{m.answer.summary}</p>{m.answer.steps.length>0&&<ol>{m.answer.steps.map((s,j)=><li key={j}>{s}</li>)}</ol>}{m.answer.example&&<p><b>Example:</b> {m.answer.example}</p>}<p>{m.answer.followUp}</p></div></article>)}</div>}
 <form className="rc-ask" onSubmit={ask}><textarea rows={2} aria-label="Your doubt" maxLength={1600} value={question} onChange={e=>Q(e.target.value)} placeholder="Kya samajh nahi aaya? Ask your question…" required/><button className="nl-primary" disabled={!question.trim()}>Ask →</button></form><p className="rc-help">{route.mode!=='notes'&&'Video pauses when you ask. Resume using the video controls. '}Questions use NOVA's existing knowledge and maths engine; open Ask NOVA for more options.</p></section>
 <section id="chapter-notes" className="rc-notes nl-panel"><div className="rc-section-title"><h2>Chapter notes</h2>{notes&&<button className="rc-link" onClick={()=>downloadNotes(selected,notes)}>Download notes</button>}</div>
 {notes?<><p className="rc-help">{!preparedNotes&&validNotes(video?.study_notes)?'Published lesson notes':'Prepared revision notes'}</p><p>{notes.summary}</p>{notes.sections.map((n,i)=><article key={i}><h3>{n.title}</h3><p>{n.body}</p></article>)}{notes.practice.length>0&&<><h3>Practice &amp; answers</h3>{notes.practice.map((p,i)=><details key={i}><summary>{p.question}</summary><p>{p.answer}</p></details>)}</>}</>:<p>Notes for this chapter have not been prepared yet.</p>}
 <Link className="nl-primary rc-quiz" href={quizPath(grade,selected.id)}>Start chapter quiz →</Link></section></>:<><div className="rc-heading"><div><h1>Video classroom</h1><p>Choose a class, subject and chapter.</p></div><label>Class <select value={grade} onChange={e=>{const next=+e.target.value;Route({grade:next,mode:'class'});S('');history.replaceState(null,'',classroomPath(next));}}>{Array.from({length:12},(_,i)=><option key={i} value={i+1}>Class {i+1}</option>)}</select></label></div>
 {route.topic&&<p>{loading?'Finding your chapter…':'This chapter is not in the current library.'}</p>}
 <div className="rc-subjects">{subjects.map(s=><button key={s.name} className="nl-panel" aria-pressed={subject===s.name} onClick={()=>S(s.name)}><b>{subjectLabel(s.name)}</b><small>{s.topics.length} topics{!loading&&!error?' · '+s.topics.filter(r=>published.has(r.id)).length+' published':''}</small></button>)}</div>
 {group&&bookIndex(group.topics).map(b=><section key={b.name} className="nl-panel rc-book"><h2>{b.name}</h2>{b.topics.map(r=><a key={r.id} href={classroomPath(r.grade,r.id)}><span>{r.topic}</span><small>{published.has(r.id)?'Watch video':loading?'Checking…':error?'Availability unknown':'Video pending'} →</small></a>)}</section>)}
 </>}</div></main>;
}
