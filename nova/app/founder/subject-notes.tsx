'use client';
import { subjectNotesHtml,type SubjectNoteEntry } from './study-notes';
export default function SubjectNotes({grade,subject,entries,missing=[],publishedOnly=false}:{grade:number;subject:string;entries:SubjectNoteEntry[];missing?:string[];publishedOnly?:boolean}){
  const save=()=>{
    const file=new Blob([subjectNotesHtml(grade,subject,entries,missing,publishedOnly)],{type:'text/html;charset=utf-8'});
    const link=document.createElement('a'),url=URL.createObjectURL(file);
    link.href=url;link.download='NOVA-Class-'+grade+'-'+subject.replace(/[^\p{L}\p{N}-]+/gu,'-')+'-Revision-Notes.html';
    link.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
  };
  return <section className="mt-4 rounded-xl border border-cyan-400/30 bg-[#121a30] p-4" aria-label={subject+' subject revision notes'}>
    <h3 className="font-bold text-lg text-cyan-200">{subject} — Revision notes</h3>
    <p className="text-sm text-slate-300">{publishedOnly?entries.length+' published lessons with notes · not a full syllabus guarantee':entries.length+' lessons with notes · '+missing.length+' topics still need notes'}</p>
    {entries.length>0?<><details className="mt-3"><summary className="cursor-pointer font-semibold">Read combined notes & practice</summary>{entries.map(e=><article key={e.id} className="mt-4 border-t border-slate-600 pt-3">
      <h4 className="font-bold text-violet-200">{e.title}</h4><p className="my-2">{e.notes.summary}</p>
      {e.notes.sections.map((n,i)=><div key={i} className="my-2"><strong>{n.title}</strong><p className="whitespace-pre-wrap">{n.body}</p></div>)}
      {e.notes.practice.length>0&&<details className="mt-2"><summary>Practice & answers</summary>{e.notes.practice.map((q,i)=><div key={i} className="my-2"><p>{q.question}</p><p className="text-cyan-200">{q.answer}</p></div>)}</details>}
    </article>)}</details><button className="mt-3 rounded-xl bg-violet-700 px-4 py-3 font-bold" onClick={save}>Download subject revision notes</button></>:<p className="mt-2">Notes will appear once a lesson is prepared.</p>}
    {!publishedOnly&&missing.length>0&&<details className="mt-3 text-sm text-slate-300"><summary>Topics without notes yet ({missing.length})</summary><ul className="list-disc pl-5 mt-2">{missing.map((t,i)=><li key={i}>{t}</li>)}</ul></details>}
  </section>;
}
