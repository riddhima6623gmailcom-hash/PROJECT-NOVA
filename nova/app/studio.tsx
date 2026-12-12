"use client";
import {useState,useEffect,useRef} from 'react';
type Pic={mimeType:string;data:string;name:string};type Msg={role:'user'|'model';text:string};type Chat={id:string;title:string;messages:Msg[]};type Profile={standard:string;board:string;language:string};
const field='w-full rounded-xl border border-violet-400/25 bg-[#100d20] p-3 text-white';const btn='rounded-xl border border-violet-400/30 bg-violet-900/30 px-4 py-2 disabled:opacity-40';const primary='rounded-xl bg-violet-600 px-5 py-3 font-bold disabled:opacity-40';
async function request(message:string,history:Msg[]=[],images:Pic[]=[]){const r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message,history,images})});const d=await r.json();if(!r.ok||typeof d.answer!=='string')throw Error(d.error||'No answer received');return d.answer as string;}
function Answer({text}:{text:string}){return <div className="space-y-2 break-words leading-relaxed">{text.split('\n').map((l,i)=><p key={i} className={/^#/.test(l)?'font-bold text-lg text-violet-200 mt-3':''}>{l.replace(/^#+\s*/,'').split(/(\*\*[^*]+\*\*)/).map((p,j)=>p.startsWith('**')?<strong key={j}>{p.slice(2,-2)}</strong>:p)}</p>)}</div>}
async function compress(file:File):Promise<Pic>{if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>20*1024*1024)throw Error('Choose JPG, PNG or WebP under 20 MB.');const bitmap=await createImageBitmap(file);try{const c=document.createElement('canvas');const scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height));c.width=Math.max(1,Math.round(bitmap.width*scale));c.height=Math.max(1,Math.round(bitmap.height*scale));const ctx=c.getContext('2d');if(!ctx)throw Error('Image processing unavailable');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(bitmap,0,0,c.width,c.height);let data=c.toDataURL('image/jpeg',.82).split(',')[1];while(data.length>360000&&Math.max(c.width,c.height)>650){const t=document.createElement('canvas');t.width=Math.round(c.width*.8);t.height=Math.round(c.height*.8);t.getContext('2d')!.drawImage(c,0,0,t.width,t.height);c.width=t.width;c.height=t.height;c.getContext('2d')!.drawImage(t,0,0);data=c.toDataURL('image/jpeg',.75).split(',')[1];}if(data.length>360000)throw Error('Photo too detailed; crop or resize it.');return {mimeType:'image/jpeg',data,name:file.name};}finally{bitmap.close();}}
function Photos({pics,setPics,max,busy}:{pics:Pic[];setPics:(p:Pic[])=>void;max:number;busy:boolean}){const [err,setErr]=useState('');const [reading,setReading]=useState(false);return <div className="space-y-2"><label className="inline-block cursor-pointer rounded-xl border border-violet-400/30 px-3 py-2">📎 {reading?'Preparing…':`Attach photos (${pics.length}/${max})`}<input type="file" multiple={max>1} accept="image/jpeg,image/png,image/webp" disabled={busy||reading||pics.length>=max} className="sr-only" onChange={async e=>{const files=Array.from(e.target.files||[]);e.target.value='';setErr('');if(files.length+pics.length>max){setErr(`Maximum ${max} photos.`);return;}setReading(true);try{setPics([...pics,...await Promise.all(files.map(compress))]);}catch(e){setErr(String(e));}finally{setReading(false);}}}/></label><p className="text-xs text-slate-400">Photos go to the AI provider. Avoid personal information.</p>{err&&<p role="alert" className="text-red-300">{err}</p>}<div className="flex flex-wrap gap-2">{pics.map((p,i)=><div key={i} className="w-24 rounded-lg bg-[#100d20] p-2"><img src={`data:${p.mimeType};base64,${p.data}`} alt={`Page ${i+1}`} className="h-20 w-full object-contain"/><p className="text-xs">Page {i+1}</p><div className="flex justify-between"><button disabled={busy||reading||i===0} aria-label="Move earlier" onClick={()=>{const a=[...pics];[a[i-1],a[i]]=[a[i],a[i-1]];setPics(a);}}>←</button><button disabled={busy||reading||i===pics.length-1} aria-label="Move later" onClick={()=>{const a=[...pics];[a[i+1],a[i]]=[a[i],a[i+1]];setPics(a);}}>→</button><button disabled={busy||reading} aria-label="Remove photo" onClick={()=>setPics(pics.filter((_,j)=>j!==i))}>×</button></div></div>)}</div></div>}
const context=(p:Profile)=>`Student class ${p.standard}, board ${p.board}. Answer in ${p.language}. `;
export function Brain(p:Profile){const [chats,setChats]=useState<Chat[]>([]),[id,setId]=useState(''),[query,setQuery]=useState(''),[draft,setDraft]=useState(''),[pics,setPics]=useState<Pic[]>([]),[busy,setBusy]=useState(false),[error,setError]=useState(''),[pending,setPending]=useState<{text:string;pics:Pic[]}|null>(null),[save,setSave]=useState(false),[side,setSide]=useState(true);const end=useRef<HTMLDivElement>(null);const chat=chats.find(c=>c.id===id);const messages=chat?.messages||[];useEffect(()=>{if(save)try{localStorage.setItem('nova-v7-chats',JSON.stringify(chats));}catch{}},[chats,save]);useEffect(()=>{end.current?.scrollIntoView({block:'nearest',behavior:'smooth'});},[chats,busy,error]);function fresh(){setId('');setDraft('');setPics([]);setPending(null);setError('');}async function send(retry=false){if(busy||(!retry&&pending)||(!retry&&!draft.trim()&&!pics.length))return;const text=retry&&pending?pending.text:draft.trim()||'Explain this photo.';const images=retry&&pending?pending.pics:pics;const cid=id||crypto.randomUUID();const prior=retry?messages.slice(0,-1):messages;if(!retry){const next={id:cid,title:chat?.title||text.slice(0,55),messages:[...prior,{role:'user' as const,text:text+(images.length?' [Photo attached]':'')}]};setChats(c=>[next,...c.filter(x=>x.id!==cid)]);setId(cid);setDraft('');setPics([]);setPending({text,pics:images});}setBusy(true);setError('');try{const answer=await request(context(p)+"Chat naturally like a friendly, respectful study tutor. Match the student’s conversational tone and language when requested. For greetings respond briefly; avoid unnecessary headings. Encourage independent learning and real-world support. Question: "+text,prior,images);setChats(c=>c.map(x=>x.id===cid?{...x,messages:[...x.messages,{role:'model',text:answer}]}:x));setPending(null);}catch(e){setError(e instanceof Error?e.message:'Try again');}finally{setBusy(false);}}
return <div className="mt-5"><button className={btn} onClick={()=>setSide(!side)}>☰ Chat history</button><div className="mt-3 flex flex-col md:flex-row gap-4">{side&&<aside className="md:w-64 shrink-0 rounded-2xl bg-[#100d20] p-3 space-y-3"><button className={primary+' w-full'} disabled={busy} onClick={fresh}>＋ New chat</button><input className={field} placeholder="Search chats" value={query} onChange={e=>setQuery(e.target.value)}/><div className="max-h-72 overflow-auto space-y-2">{chats.filter(c=>c.title.toLowerCase().includes(query.toLowerCase())).map(c=><div key={c.id} className="rounded-lg border border-white/10 p-2"><button disabled={busy} className="w-full text-left break-words" onClick={()=>{fresh();setId(c.id);}}>{c.title}</button><div className="flex gap-3 text-xs text-violet-300"><button disabled={busy} onClick={()=>{const t=window.prompt('Chat title',c.title);if(t?.trim())setChats(a=>a.map(x=>x.id===c.id?{...x,title:t.trim().slice(0,80)}:x));}}>Rename</button><button disabled={busy} onClick={()=>{setChats(a=>a.filter(x=>x.id!==c.id));if(id===c.id)fresh();}}>Delete</button></div></div>)}</div><label className="text-xs"><input type="checkbox" checked={save} disabled={busy} onChange={e=>{if(e.target.checked){try{const old=JSON.parse(localStorage.getItem('nova-v7-chats')||'[]') as Chat[];if(Array.isArray(old))setChats(a=>[...a,...old.filter(x=>!a.some(y=>y.id===x.id))]);}catch{}setSave(true);}else{setSave(false);try{localStorage.removeItem('nova-v7-chats');}catch{}}}}/> Save history on this device</label><p className="text-xs text-slate-400">Optional. Avoid shared devices. Photos are not saved.</p></aside>}<div className="flex-1 min-w-0"><div className="h-[55vh] overflow-y-auto rounded-2xl bg-[#100d20] p-4 space-y-5">{!messages.length&&<div className="text-center py-12"><h3 className="text-2xl text-violet-200">Hey! What’s on your mind?</h3><p className="text-slate-400">Ask anything, share a doubt, or just say hello!</p></div>}{messages.map((m,i)=><div key={i} className={m.role==='user'?'ml-auto max-w-[85%] rounded-2xl bg-violet-900/60 p-4':'p-2'}><p className="font-bold text-violet-300 mb-2">{m.role==='user'?'You':'✦ NOVA AI'}</p><Answer text={m.text}/>{m.role==='model'&&<ReadText text={m.text} language={p.language}/>}{m.role==='model'&&<button className="text-xs text-violet-300 mt-2" onClick={()=>void navigator.clipboard.writeText(m.text).catch(()=>window.alert('Copy unavailable'))}>Copy answer</button>}</div>)}{busy&&<p role="status" className="animate-pulse text-violet-300">✦ NOVA is thinking…</p>}{error&&<div role="alert" className="text-red-300">{error} <button className={btn} onClick={()=>void send(true)}>Retry</button><button className={btn} onClick={()=>{setPending(null);setError('');}}>Dismiss</button></div>}<div ref={end}/></div><div className="mt-3 rounded-2xl border border-violet-400/30 p-3"><textarea className={field} rows={2} maxLength={2000} placeholder="Ask NOVA anything…" value={draft} disabled={busy||!!pending} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();void send();}}}/><div className="flex items-start justify-between gap-2"><Photos pics={pics} setPics={setPics} max={1} busy={busy||!!pending}/><button className={primary} disabled={busy||!!pending||(!draft.trim()&&!pics.length)} onClick={()=>void send()}>↑ Send</button></div></div></div></div></div>}
export function AcademyStudio(p:Profile){const [mode,setMode]=useState(''),[topic,setTopic]=useState(''),[subject,setSubject]=useState('Auto detect'),[book,setBook]=useState(''),[lang,setLang]=useState(p.language),[pics,setPics]=useState<Pic[]>([]),[tab,setTab]=useState('Explanation'),[results,setResults]=useState<Record<string,string>>({}),[busy,setBusy]=useState(false),[err,setErr]=useState(''),[follow,setFollow]=useState('');const tabs=mode==='chapter'?['Explanation','Summary','Questions & answers','MCQ practice','Flashcards','Revision notes','Word meanings','Fill in the blanks','True or false','Characters & moral','Teach NOVA back']:['Meaning','Translation','Synonyms & antonyms','Pronunciation'];function reset(){window.speechSynthesis?.cancel();setResults({});setErr('');}async function run(t:string,extra=''){if(busy||(!topic.trim()&&!pics.length))return;window.speechSynthesis?.cancel();setTab(t);setBusy(true);setErr('');try{const a=await request(context({...p,language:lang})+`Mode ${mode}. Subject ${subject}. Textbook ${book||'unspecified'}. Topic ${topic||'Identify chapter from photos'}. Task ${t}. ${extra}. Photos are ordered by page. Explain only readable material; do not invent textbook content. For ambiguous titles ask for clarification. For dictionary Meaning task return only the plain meaning, without headings, pronunciation, examples or extra commentary. For other dictionary tasks answer only the requested task. For MCQ hide answers until requested.`,[],pics);setResults(r=>({...r,[t]:a}));}catch(e){setErr(e instanceof Error?e.message:'Try again');}finally{setBusy(false);}}function voice(){type R={lang:string;onresult:((e:{results:ArrayLike<ArrayLike<{transcript:string}>>})=>void)|null;onerror:(()=>void)|null;start:()=>void};const w=window as unknown as {SpeechRecognition?:new()=>R;webkitSpeechRecognition?:new()=>R};const C=w.SpeechRecognition||w.webkitSpeechRecognition;if(!C){setErr('Voice input unavailable in this browser.');return;}const r=new C();r.lang=({English:'en-IN',Hindi:'hi-IN',Gujarati:'gu-IN',Marathi:'mr-IN'} as Record<string,string>)[lang]||'en-IN';r.onresult=e=>{setTopic(e.results[0][0].transcript.slice(0,200));reset();};r.onerror=()=>setErr('Microphone unavailable.');try{r.start();}catch{setErr('Microphone unavailable.');}}
return <div className="mt-5 space-y-4">{!mode?<div className="grid sm:grid-cols-2 gap-4">{[['chapter','📚 Easy Chapter','Understand textbook pages, practice and revise.'],['dictionary','🔤 Smart Dictionary','Explore words, meanings and translations.']].map(([m,t,d])=><button key={m} className="rounded-2xl bg-violet-900/30 border border-violet-400/30 p-8 text-left" onClick={()=>{setMode(m);setTab(m==='chapter'?'Explanation':'Meaning');}}><h3 className="text-xl font-bold">{t}</h3><p className="mt-2 text-slate-300">{d}</p></button>)}</div>:<><button className={btn} disabled={busy} onClick={()=>{setMode('');setTopic('');setPics([]);reset();}}>← Academy</button><h3 className="text-2xl font-bold">{mode==='chapter'?'Easy Chapter':'Smart Dictionary'}</h3><div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-4"><div className="rounded-2xl bg-[#100d20] p-4 space-y-3"><h4 className="font-bold text-violet-300">1 · Learning material</h4>{mode==='chapter'&&<><label>Subject<select className={field} disabled={busy} value={subject} onChange={e=>{setSubject(e.target.value);reset();}}>{['Auto detect','English','Mathematics','Science','EVS','Social Studies','History','Geography','Hindi','Gujarati','Marathi','Computer Science','Economics','Other'].map(x=><option key={x}>{x}</option>)}</select></label><label>Textbook (optional)<input className={field} maxLength={150} disabled={busy} value={book} onChange={e=>{setBook(e.target.value);reset();}}/></label></>}<label>{mode==='chapter'?'Chapter title':'Word or phrase'}<input className={field} maxLength={200} disabled={busy} value={topic} onChange={e=>{setTopic(e.target.value);reset();}}/></label><button className={btn} disabled={busy} onClick={voice}>🎙 Voice input</button><label className="block">Answer language<select className={field} disabled={busy} value={lang} onChange={e=>{setLang(e.target.value);reset();}}>{['English','Hindi','Gujarati','Marathi','Tamil','Telugu','Bengali','Urdu'].map(x=><option key={x}>{x}</option>)}</select></label>{mode==='chapter'&&<Photos pics={pics} setPics={a=>{setPics(a);reset();}} max={10} busy={busy}/>}<button className={primary+' w-full'} disabled={busy||(!topic.trim()&&!pics.length)} onClick={()=>void run(tabs[0])}>Start learning</button></div><div className="rounded-2xl border border-violet-400/20 p-4 space-y-4"><h4 className="font-bold text-violet-300">2 · Study workspace</h4><div className="flex flex-wrap gap-2">{tabs.map(t=><button key={t} className={btn+(tab===t?' bg-violet-700':'')} disabled={busy||(!topic.trim()&&!pics.length)} onClick={()=>{window.speechSynthesis?.cancel();setTab(t);if(!results[t])void run(t);}}>{t}</button>)}</div>{busy?<p role="status">✦ NOVA is preparing your lesson…</p>:err?<p role="alert" className="text-red-300">{err} <button className={btn} onClick={()=>void run(tab)}>Retry</button></p>:results[tab]?<><Answer text={results[tab]}/>{(mode==='chapter'||tab==='Meaning')&&<ReadText key={lang+tab+results[tab]} text={results[tab]} language={lang}/>}<button className={btn} onClick={()=>{const u=URL.createObjectURL(new Blob([results[tab]],{type:'text/plain'}));const a=document.createElement('a');a.href=u;a.download='NOVA-study-notes.txt';a.click();URL.revokeObjectURL(u);}}>Download notes</button><input className={field} placeholder="Ask a follow-up" maxLength={500} value={follow} onChange={e=>setFollow(e.target.value)}/><button className={btn} disabled={!follow.trim()} onClick={()=>{void run(tab,follow);setFollow('');}}>Ask follow-up</button></>:<p className="text-slate-400">Choose learning material to begin.</p>}</div></div></>}</div>}

function ReadText({text,language}:{text:string;language:string}){
  const [status,S]=useState('');
  const [audio,A]=useState('');
  const [busy,B]=useState(false);
  const [index,I]=useState(0);
  const token=useRef(0);
  const player=useRef<HTMLAudioElement>(null);
  const clean=text.replace(/[*#`]/g,'');
  const chunks=clean.match(/[\s\S]{1,1800}/g)||[];

  useEffect(()=>{
    return ()=>{
      if(audio) URL.revokeObjectURL(audio);
    };
  },[audio]);

  useEffect(()=>{
    return ()=>{token.current++;};
  },[]);

  async function play(n=0){
    const id=++token.current;
    player.current?.pause();
    A('');
    B(true);
    I(n);
    S('Generating '+language+' voice...');

    try{
      const response=await fetch('/api/voice',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({text:chunks[n]})
      });

      if(!response.ok)
        throw Error('Voice temporarily unavailable.');

      const blob=await response.blob();

      if(token.current!==id)return;

      A(URL.createObjectURL(blob));
      S('Voice ready. Press Play.');
    }catch{
      if(token.current===id)
        S('Voice unavailable. Please try again.');
    }finally{
      if(token.current===id)B(false);
    }
  }

  return <div className="rounded-xl border border-violet-400/30 p-3 space-y-3">
    <div className="flex flex-wrap gap-2">
      <button className={btn}
        disabled={busy}
        onClick={()=>void play(0)}>
        🔊 Listen
      </button>

      <button className={btn}
        onClick={()=>{
          token.current++;
          player.current?.pause();
          A('');
          B(false);
          S('Stopped');
        }}>
        Stop
      </button>
    </div>

    {audio&&<audio
      ref={player}
      src={audio}
      controls
      className="w-full"
      onEnded={()=>{
        if(index+1<chunks.length)
          void play(index+1);
        else S('Finished');
      }}
    />}

    <p role="status">{status}</p>
  </div>;
}
