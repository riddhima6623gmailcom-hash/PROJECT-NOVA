'use client';
import {useEffect,useState} from 'react';
import type {Row,StudyNotes} from '../founder/bulk-engine';
import {classroomPath} from '../live-classroom/classroom-route';
import {safeGrade,learningPath} from '../quiz/quiz-route';
import {builtInRows} from '../founder/syllabus';
import SyllabusBrowser from '../components/syllabus-browser';
import SubjectNotes from '../founder/subject-notes';
type Video={lesson_id:string;grade:number;subject:string;chapter:string;title:string;object_path:string;study_notes?:StudyNotes};
const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const validNotes=(n:StudyNotes|undefined):n is StudyNotes=>!!n&&typeof n.summary==='string'&&Array.isArray(n.sections)&&Array.isArray(n.practice)&&n.sections.every(x=>typeof x.title==='string'&&typeof x.body==='string')&&n.practice.every(x=>typeof x.question==='string'&&typeof x.answer==='string');
export default function VideoAcademy(){
 const [videos,V]=useState<Video[]>([]),[error,E]=useState(''),[loading,L]=useState(true),[grade,G]=useState(6),[subject,S]=useState('');
 useEffect(()=>{G(safeGrade(new URLSearchParams(location.search).get('grade')));},[]);
 const [retry,Retry]=useState(0),[playing,Play]=useState('');
 useEffect(()=>{const abort=new AbortController();async function load(){L(true);E('');try{
   if(!url||!key)throw Error('Video library is not configured yet.');
   const query=url+'/rest/v1/nova_published_videos?select=lesson_id,grade,subject,chapter,title,object_path';const opts={headers:{apikey:key},signal:abort.signal};let res=await fetch(query+',study_notes&order=published_at.desc',opts);if(res.status===400)res=await fetch(query+'&order=published_at.desc',opts);
   if(!res.ok)throw Error('Published videos are temporarily unavailable. You can still browse every syllabus topic.');
   const data=await res.json();if(!Array.isArray(data))throw Error('Published video index not ready.');
   V(data.filter((v:Video)=>v&&typeof v.lesson_id==='string'&&Number.isInteger(v.grade)&&v.grade>=1&&v.grade<=12&&typeof v.subject==='string'&&typeof v.chapter==='string'&&typeof v.title==='string'&&typeof v.object_path==='string'&&v.object_path.length>0));
 }catch(e){if(!abort.signal.aborted){V([]);E(e instanceof Error?e.message:String(e));}}finally{if(!abort.signal.aborted)L(false);}}void load();return()=>abort.abort();},[retry]);
 const published=new Map(videos.map(v=>[v.lesson_id,v]));
 const catalogIds=new Set(builtInRows.map(r=>r.id));
 const additional:Row[]=videos.filter(v=>!catalogIds.has(v.lesson_id)).map(v=>({id:v.lesson_id,grade:v.grade,subject:v.subject,chapter:v.chapter,topic:v.title,book:'Additional published lessons',source:''}));
 const rows=[...builtInRows,...additional];
 const lessons=videos.filter(v=>v.grade===grade&&v.subject===subject);
 return <main className="min-h-screen bg-[#130e24] text-white p-5"><div className="max-w-5xl mx-auto space-y-5">
 <a href={learningPath(grade,"premium")} className="text-violet-300">← NOVA Premium</a><h1 className="text-3xl font-black text-violet-200">NOVA Premium · Video Academy</h1>
 <label className="block font-bold">Class<select className="block w-full max-w-sm rounded-xl border border-violet-400/40 bg-[#211638] p-3 mt-1" value={grade} onChange={e=>{G(Number(e.target.value));S('');Play('');}}>{Array.from({length:12},(_,i)=><option key={i+1} value={i+1}>Class {i+1}</option>)}</select></label>
 <p className="text-slate-300 text-sm">Choose a subject to browse its chapters, grammar and founder-published lessons. The configured catalog includes NOVA enrichment; prescribed books may vary by school.</p>
 {loading?<p className="text-sm text-slate-300" role="status">Checking published videos…</p>:error?<div className="rounded-xl border border-amber-400/30 bg-[#392b32] p-3 flex flex-wrap gap-2 items-center" role="alert"><span className="flex-1 text-sm">{error}</span><button className="rounded-lg bg-violet-700 px-3 py-2 font-bold" onClick={()=>Retry(x=>x+1)}>Retry</button></div>:null}
 <SyllabusBrowser rows={rows} grade={grade} subject={subject} onSubject={name=>{S(name);Play('');}} isAvailable={r=>published.has(r.id)} availableLabel="published" availabilityKnown={!error&&!loading}
 renderTopic={r=>{
   const v=published.get(r.id);
   if(!v)return <div className="space-y-2"><p className="text-sm text-slate-300">{loading?'Checking video availability…':error?'Video availability unavailable':'Video not published yet'}</p><a className="inline-block rounded-lg border border-violet-300/50 px-3 py-2 font-semibold text-cyan-100" href={classroomPath(r.grade,r.id)}>Open classroom →</a></div>;
   return <div className="space-y-2">
    <p className="text-sm text-emerald-200">Founder-approved video</p><a className="inline-block text-cyan-100 underline" href={classroomPath(r.grade,r.id)}>Open video classroom →</a>
    {v.title!==r.topic&&<p className="font-semibold">{v.title}</p>}
    <button className="bg-violet-700 rounded-lg px-4 py-2 font-bold" onClick={()=>Play(old=>old===v.lesson_id?'':v.lesson_id)}>{playing===v.lesson_id?'Close video':'Watch lesson'}</button>
    {playing===v.lesson_id&&<video preload="metadata" controls playsInline className="w-full rounded-xl bg-black" src={url+'/storage/v1/object/public/nova-approved-videos/'+encodeURIComponent(v.object_path)}/>}
    {validNotes(v.study_notes)&&<details className="mt-3"><summary className="font-bold text-cyan-200">Lesson notes &amp; practice</summary><p className="my-2">{v.study_notes.summary}</p>{v.study_notes.sections.map((section,i)=><article key={i} className="my-3"><h4 className="font-bold">{section.title}</h4><p className="whitespace-pre-wrap">{section.body}</p></article>)}{v.study_notes.practice.map((q,i)=><details key={i} className="my-2"><summary>{q.question}</summary><p>{q.answer}</p></details>)}</details>}
   </div>;
 }}/>
 {subject&&lessons.length>0&&<SubjectNotes grade={grade} subject={subject} publishedOnly entries={lessons.flatMap(v=>validNotes(v.study_notes)?[{id:v.lesson_id,title:v.title,notes:v.study_notes}]:[])}/>}
 </div></main>;
}
