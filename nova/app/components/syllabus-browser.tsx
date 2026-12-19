import type {ReactNode} from 'react';
import type {Row} from '../founder/bulk-engine';
import {subjectIndex,bookIndex,subjectLabel} from './syllabus-index';

type Props={
 rows:readonly Row[];grade:number;subject:string;onSubject:(subject:string)=>void;
 isAvailable:(row:Row)=>boolean;availableLabel:string;availabilityKnown?:boolean;disabled?:boolean;
 renderTopic:(row:Row)=>ReactNode;
};
export default function SyllabusBrowser({rows,grade,subject,onSubject,isAvailable,availableLabel,availabilityKnown=true,disabled=false,renderTopic}:Props){
 const subjects=subjectIndex(rows,grade);
 const current=subjects.find(s=>s.name===subject);
 return <div className="space-y-4">
   <div className="grid grid-cols-2 sm:grid-cols-3 gap-2" aria-label={'Class '+grade+' subjects'}>
     {subjects.map(s=>{const ready=s.topics.filter(isAvailable).length;return <button type="button" key={s.name} disabled={disabled} aria-pressed={subject===s.name} onClick={()=>onSubject(s.name)}
       className={'text-left rounded-xl border p-3 transition-colors focus-visible:outline-2 focus-visible:outline-cyan-200 disabled:opacity-50 '+(subject===s.name?'bg-violet-700 border-violet-300':'bg-[#25213d] border-violet-400/30 hover:border-cyan-300')}>
       <span className="block font-black text-base sm:text-lg">{subjectLabel(s.name)}</span>
       <span className="block mt-1 text-xs sm:text-sm text-slate-100">{s.topics.length} topics{availabilityKnown?' · '+ready+' '+availableLabel:''}</span>
     </button>;})}
   </div>
   {current?<section className="space-y-4" aria-label={current.name+' syllabus'}>
     <div className="flex items-center justify-between gap-2 flex-wrap"><h3 className="font-black text-2xl text-cyan-200">{subjectLabel(current.name)}</h3><span className="text-sm text-slate-300">{current.topics.length} topics</span></div>
     {bookIndex(current.topics).map(book=><section key={book.name} className="rounded-xl border border-slate-500/40 bg-[#1e263d] p-3 sm:p-4 space-y-2">
       <h4 className="font-bold text-lg text-violet-200">{book.name}</h4>
       <div className="space-y-2">{book.topics.map(row=><article key={row.id} className="rounded-lg bg-[#29334d] p-3 space-y-2">
         <h5 className="font-semibold text-base sm:text-lg leading-snug break-words">{row.topic}</h5>
         {row.chapter!==row.topic&&<p className="text-xs text-slate-300">{row.chapter}</p>}
         {renderTopic(row)}
       </article>)}</div>
     </section>)}
   </section>:subjects.length?<p className="text-sm text-slate-200">Select a subject to see all its chapters and topics.</p>:<p className="text-sm text-slate-200">No syllabus configured for this class yet.</p>}
 </div>;
}
