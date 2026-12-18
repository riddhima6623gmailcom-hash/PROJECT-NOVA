'use client';
import {useEffect,useState} from 'react';
import type { StudyNotes } from '../founder/bulk-engine';
import SubjectNotes from '../founder/subject-notes';
type Video={lesson_id:string;grade:number;subject:string;chapter:string;title:string;object_path:string;study_notes?:StudyNotes};
const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export default function VideoAcademy(){
 const [videos,V]=useState<Video[]>([]),[error,E]=useState(''),[loading,L]=useState(true),[grade,G]=useState(6),[subject,S]=useState('All subjects');
 useEffect(()=>{const abort=new AbortController();async function load(){try{if(!url||!key)throw Error('Video library is not configured yet.');const query=url+'/rest/v1/nova_published_videos?select=lesson_id,grade,subject,chapter,title,object_path';const opts={headers:{apikey:key},signal:abort.signal};let res=await fetch(query+',study_notes&order=published_at.desc',opts);if(res.status===400)res=await fetch(query+'&order=published_at.desc',opts);if(!res.ok)throw Error('Video library is not available yet.');const data=await res.json();if(!Array.isArray(data))throw Error('Video library not ready.');V(data);}catch(e){if(!abort.signal.aborted)E(String(e));}finally{if(!abort.signal.aborted)L(false);}}void load();return()=>abort.abort();},[]);
 const subjects=[...new Set(videos.filter(v=>v.grade===grade).map(v=>v.subject))].sort();
 const groups=subjects.filter(name=>subject==='All subjects'||subject===name);
 const validNotes=(n:StudyNotes|undefined):n is StudyNotes=>!!n&&typeof n.summary==='string'&&Array.isArray(n.sections)&&Array.isArray(n.practice)&&n.sections.every(x=>typeof x.title==='string'&&typeof x.body==='string')&&n.practice.every(x=>typeof x.question==='string'&&typeof x.answer==='string');
 return <main className="min-h-screen bg-[#130e24] text-white p-5"><div className="max-w-5xl mx-auto space-y-5">
 <a href="/" className="text-violet-300">← NOVA</a><h1 className="text-3xl font-bold text-violet-200">NOVA Video Academy</h1><p>Founder-approved learning videos</p>
 <div className="flex flex-wrap gap-3"><label>Class <select className="bg-[#211638] p-2 rounded-xl" value={grade} onChange={e=>{G(Number(e.target.value));S('All subjects');}}>{Array.from({length:12},(_,i)=><option key={i+1}>{i+1}</option>)}</select></label><label>Subject <select className="bg-[#211638] p-2 rounded-xl" value={subject} onChange={e=>S(e.target.value)}>{['All subjects',...subjects].map(s=><option key={s}>{s}</option>)}</select></label></div>
 {loading?<p>Loading videos…</p>:error?<p role="alert">{error}</p>:groups.length?groups.map(name=>{
 const lessons=videos.filter(v=>v.grade===grade&&v.subject===name);
 return <section key={name} className="space-y-3">
 <h2 className="text-2xl font-black text-cyan-200">{name}</h2>
 <div className="grid sm:grid-cols-2 gap-4">{lessons.map(v=><article key={v.lesson_id} className="rounded-2xl bg-[#211638] p-3 border border-violet-400/30">
 <p className="text-sm text-violet-300">{v.chapter}</p><h3 className="font-bold text-xl">{v.title}</h3>
 <video preload="none" controls playsInline className="w-full rounded-xl mt-3" src={url+'/storage/v1/object/public/nova-approved-videos/'+encodeURIComponent(v.object_path)}/>
 {validNotes(v.study_notes)&&<details className="mt-3"><summary className="font-bold text-cyan-200">Lesson notes & practice</summary><p className="my-2">{v.study_notes.summary}</p>{v.study_notes.sections.map((section,i)=><article key={i} className="my-3"><h4 className="font-bold">{section.title}</h4><p className="whitespace-pre-wrap">{section.body}</p></article>)}{v.study_notes.practice.map((q,i)=><details key={i} className="my-2"><summary>{q.question}</summary><p>{q.answer}</p></details>)}</details>}</article>)}</div>
 <SubjectNotes grade={grade} subject={name} publishedOnly entries={lessons.flatMap(v=>validNotes(v.study_notes)?[{id:v.lesson_id,title:v.title,notes:v.study_notes}]:[])}/>
 </section>;
 }):<p>No approved videos published for this selection yet.</p>}</div></main>;
}
