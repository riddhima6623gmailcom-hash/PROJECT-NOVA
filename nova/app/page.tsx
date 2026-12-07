
"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import novaWings from "./nova-wings.webp";

const modules = [
  { icon: "📚", name: "NOVA Academy", desc: "Learn every subject", color: "#a78bfa" },
  { icon: "🧠", name: "NOVA Brain", desc: "Your personal AI tutor", color: "#f9a8d4" },
  { icon: "🔬", name: "NOVA Lab", desc: "Explore science and diagrams", color: "#67e8f9" },
  { icon: "💻", name: "NOVA Skills", desc: "Build real-world skills", color: "#86efac" },
  { icon: "🚀", name: "NOVA Career", desc: "Discover your future", color: "#fdba74" },
  { icon: "📝", name: "Exam Center", desc: "Prepare with confidence", color: "#fde68a" },
  { icon: "💡", name: "NOVA Projects", desc: "Turn ideas into reality", color: "#93c5fd" },
  { icon: "🌱", name: "NOVA Wellbeing", desc: "Grow at your own pace", color: "#99f6e4" },
];

function FormattedAnswer({ text }: { text: string }) {
  function inline(line: string) {
    return line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, i) => part.startsWith("**") && part.endsWith("**") ? <strong key={i}>{part.slice(2,-2)}</strong> : part.startsWith("`") && part.endsWith("`") ? <code key={i} className="bg-white/10 rounded px-1">{part.slice(1,-1)}</code> : part);
  }
  return <div className="space-y-2 break-words leading-relaxed">{text.split("\n").map((line,i) => {
    if (/^\s*---+\s*$/.test(line)) return <hr key={i} className="border-white/15 my-4"/>;
    if (/^#{1,6}\s/.test(line)) return <h3 key={i} className="text-lg font-bold text-violet-200 mt-4">{inline(line.replace(/^#+\s*/,""))}</h3>;
    if (/^\s*[-*]\s/.test(line)) return <p key={i} className="pl-3">• {inline(line.replace(/^\s*[-*]\s/,""))}</p>;
    return line.trim() ? <p key={i}>{inline(line)}</p> : <div key={i} className="h-2"/>;
  })}</div>;
}

function Academy({standard,board,language}:{standard:string;board:string;language:string}) {
  const [mode,setMode]=useState<'chapter'|'dictionary'>('chapter');
  const [topic,setTopic]=useState(''); const [book,setBook]=useState(''); const [subject,setSubject]=useState('Auto detect');
  const [lang,setLang]=useState(language); const [custom,setCustom]=useState('');
  const [result,setResult]=useState(''); const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
  const [follow,setFollow]=useState(''); const [photo,setPhoto]=useState<{mimeType:string;data:string}|null>(null); const [reading,setReading]=useState(false);
  const [saved,setSaved]=useState<{title:string;text:string}[]>([]);
  const [history,setHistory]=useState<{role:'user'|'model';text:string}[]>([]);
  const field='w-full rounded-xl border border-white/20 bg-[#100d20] p-3 text-white';
  const btn='rounded-xl border border-violet-400/30 bg-violet-900/40 p-3 text-left disabled:opacity-40';
  const target=lang==='Other'?custom.trim():lang;
  const locale=({Hindi:'hi-IN',Gujarati:'gu-IN',Marathi:'mr-IN',English:'en-IN',Tamil:'ta-IN',Telugu:'te-IN',Bengali:'bn-IN',Urdu:'ur-IN'} as Record<string,string>)[target]||'';
  const [voice,setVoice]=useState(''); const [listening,setListening]=useState(false);
  const recognition=useRef<{abort:()=>void}|null>(null);
  useEffect(()=>()=>{recognition.current?.abort();if('speechSynthesis' in window)window.speechSynthesis.cancel();},[]);
  function speak(){
    if(!('speechSynthesis' in window)||!locale){setError('Audio is unavailable for this language on this device.');return;}
    const synth=window.speechSynthesis;const voices=synth.getVoices();const v=voices.find(x=>x.lang.toLowerCase()===locale.toLowerCase())||voices.find(x=>x.lang.split('-')[0]===locale.split('-')[0]);
    if(!v&&voices.length){setError('No matching voice installed for '+target+'. Try your device speech settings.');return;}
    synth.cancel();setError('');const u=new SpeechSynthesisUtterance(result.replace(/[*#`]/g,''));u.lang=locale;if(v)u.voice=v;u.rate=0.85;u.onerror=()=>setError('Audio could not play. Check your device language voices.');synth.speak(u);
  }
  function dictate(destination:'topic'|'follow'){
    if(listening){recognition.current?.abort();setListening(false);return;}
    type SpeechResult={results:ArrayLike<ArrayLike<{transcript:string}>>};
    type SpeechInput={lang:string;onresult:((e:SpeechResult)=>void)|null;onerror:(()=>void)|null;onend:(()=>void)|null;start:()=>void;abort:()=>void};
    const w=window as unknown as {SpeechRecognition?:new()=>SpeechInput;webkitSpeechRecognition?:new()=>SpeechInput};const R=w.SpeechRecognition||w.webkitSpeechRecognition;
    if(!R){setError('Voice typing is unavailable in this browser. Try Chrome or your keyboard microphone.');return;}
    const r=new R();r.lang=voice||locale||'en-IN';r.onresult=e=>{const text=e.results[0][0].transcript;if(destination==='topic'){setTopic(text.slice(0,200));reset();}else setFollow(text.slice(0,500));};r.onerror=()=>{setError('Microphone unavailable or speech not recognised. Check permission and try again.');setListening(false);};r.onend=()=>setListening(false);recognition.current=r;try{r.start();setListening(true);setError('');}catch{setError('Could not start microphone');}
  }
  function reset(){setResult('');setHistory([]);setError('');}
  async function run(action:string){
    if(busy||reading||(!topic.trim()&&!(mode==='chapter'&&photo))||!target)return;
    setBusy(true);setError('');
    const prompt=`Academy mode: ${mode}. Class ${standard}; board ${board}; subject ${subject}; book ${book||'not specified'}. Respond in ${target}, regardless of the title language. Identify the original title across scripts and translations; use class and board as context, not as proof of a particular edition. Topic or word: ${topic.trim()||'Identify the chapter from the attached textbook photo'}. Task: ${action}. Use age-appropriate explanations. For a textbook-specific title, do not invent plot, characters, quotations or textbook questions; if unsure ask for book or page photo before giving chapter-specific details. Distinguish general knowledge from textbook content. For familiar chapter titles, first attempt identification using your knowledge, including alternate spellings and translated titles. Give a useful concise overview when confident; do not demand a photo merely because the title is in another language. if multiple versions exist, identify the likely version as provisional and ask for confirmation. If not confident, explain what information is needed. For general school topics, teach directly. If a photo is attached, prioritize its visible text and flag unreadable portions. Use clear Markdown headings and short sections. For dictionary requests give meaning, pronunciation, part of speech, example and translation, and relevant synonyms and antonyms; explain multiple senses if needed. Do not request private information.`;
    try {const r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:prompt,history:history.slice(-6),image:photo||undefined})});const d=await r.json();if(!r.ok||typeof d.answer!=='string')throw Error(d.error||'No answer received');setResult(d.answer);setHistory(h=>[...h,{role:'user' as const,text:prompt},{role:'model' as const,text:d.answer}].slice(-6));}catch(e){setError(e instanceof Error?e.message:'Try again');}finally{setBusy(false);}
  }
  async function attach(f?:File){if(!f)return;setPhoto(null);if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>2*1024*1024){setError('Choose JPG, PNG or WebP up to 2 MB');return;}setReading(true);try{const data=await new Promise<string>((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result).split(',')[1]);r.onerror=reject;r.readAsDataURL(f);});setPhoto({mimeType:f.type,data});reset();}catch{setError('Cannot read photo');}finally{setReading(false);}}
  const actions=['Full explanation','Chapter summary','Characters and moral (if relevant)','Word meanings','Questions and answers','MCQ practice (hide answers until requested)','Fill in the blanks','True or false','Important exam practice questions','Flashcards (question and answer pairs)','Revision notes','Teach NOVA back: ask me one question at a time'];
  return <div className="mt-6 space-y-4"><p className="text-violet-200">Your personal classroom • Class {standard} • {board}</p>
    <div className="grid grid-cols-2 gap-2"><button disabled={busy||reading} className={btn} onClick={()=>{setMode('chapter');setTopic('');setPhoto(null);reset();}}>📚 Smart Chapter</button><button disabled={busy||reading} className={btn} onClick={()=>{setMode('dictionary');setTopic('');setPhoto(null);reset();}}>🔤 Smart Dictionary</button></div>
    <h3 className="text-xl font-bold">{mode==='chapter'?'Learn any chapter':'Find any word meaning'}</h3>
    {mode==='chapter'&&<div className="rounded-2xl border border-violet-400/30 bg-gradient-to-br from-violet-900/40 to-[#100d20] p-4 space-y-2"><p className="text-xs tracking-widest text-violet-300">YOUR SMART CLASSROOM</p><h3 className="text-xl font-bold">What shall we learn today?</h3><p className="text-sm text-slate-300">Enter a chapter title or upload a textbook page. Choose your language and start learning.</p></div>}
    {mode==='chapter'&&<><label>Subject<select disabled={busy} className={field} value={subject} onChange={e=>{setSubject(e.target.value);reset();}}>{['Auto detect','English','Mathematics','Science','EVS','Social Studies','History','Geography','Hindi','Gujarati','Marathi','Computer Science','Economics','Other'].map(s=><option key={s}>{s}</option>)}</select></label><label>Textbook name (optional)<input disabled={busy} maxLength={150} className={field} value={book} onChange={e=>{setBook(e.target.value);reset();}}/></label></>}
    <label>{mode==='chapter'?'Chapter name':'Word or phrase'}<input disabled={busy} maxLength={200} className={field} value={topic} placeholder={mode==='chapter'?'The Greedy Barber':'Greedy'} onChange={e=>{setTopic(e.target.value);reset();}} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();void run(mode==='chapter'?'Start lesson: identify the chapter and explain it with a short summary and key points':'Meaning and examples');}}}/></label>
    <label>Answer language<select disabled={busy} className={field} value={lang} onChange={e=>{setLang(e.target.value);reset();}}>{['English','Hindi','Gujarati','Marathi','Tamil','Telugu','Bengali','Urdu','Other'].map(s=><option key={s}>{s}</option>)}</select></label>{lang==='Other'&&<input aria-label="Custom language" disabled={busy} className={field} maxLength={50} value={custom} onChange={e=>{setCustom(e.target.value);reset();}}/>}
        <div className="rounded-2xl border border-violet-400/30 p-3 space-y-2"><label className="text-sm">Speaking language<select className={field} disabled={listening} value={voice} onChange={e=>setVoice(e.target.value)}><option value="">Same as answer language</option>{[['en-IN','English'],['hi-IN','Hindi'],['gu-IN','Gujarati'],['mr-IN','Marathi'],['ta-IN','Tamil'],['te-IN','Telugu'],['bn-IN','Bengali'],['ur-IN','Urdu']].map(([v,n])=><option key={v} value={v}>{n}</option>)}</select></label><button className={btn} disabled={busy||reading} onClick={()=>dictate('topic')}>{listening?'■ Stop microphone':'🎙 Speak chapter or word'}</button><p className="text-xs text-slate-300">Voice becomes editable text before sending. Browser speech services may process your audio.</p></div>
    {mode==='chapter'&&<div className="rounded-2xl border border-dashed border-violet-400/50 bg-violet-900/20 p-4 space-y-3"><label className="block cursor-pointer text-center rounded-xl bg-violet-900/40 p-4"><span className="block text-3xl">📷</span><span className="block font-bold">Upload textbook photo</span><span className="block text-sm text-slate-300">Choose a picture • JPG, PNG, WebP • up to 2 MB</span><input disabled={busy||reading} type="file" accept="image/jpeg,image/png,image/webp" className="block mt-3 w-full text-sm file:rounded-lg file:border-0 file:bg-violet-600 file:text-white file:p-2" onChange={e=>{void attach(e.target.files?.[0]);e.target.value='';}}/></label><p className="text-xs text-slate-400">Sent to AI provider. Avoid personal information.</p>{photo&&<div className="space-y-2"><img alt="Selected textbook page" className="max-h-48 rounded-xl object-contain mx-auto" src={`data:${photo.mimeType};base64,${photo.data}`}/><button className={btn} disabled={busy} onClick={()=>{setPhoto(null);reset();}}>Remove photo</button></div>}</div>}{mode==='chapter'&&<><button className="w-full rounded-xl bg-violet-600 hover:bg-violet-500 p-4 font-bold text-white disabled:opacity-40" disabled={busy||reading||(!topic.trim()&&!photo)||!target} onClick={()=>void run('Start lesson: identify the chapter and explain it with a short summary and key points')}>{busy?'Preparing lesson…':'✦ Start learning'}</button><p className="text-sm text-violet-200">Explore your chapter</p></>}
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">{(mode==='chapter'?actions:['Meaning and examples','Translate word or sentence','Synonyms and antonyms','Spelling and pronunciation']).map(a=><button key={a} className={btn} disabled={busy||reading||(!topic.trim()&&!(mode==='chapter'&&photo))||!target} onClick={()=>void run(a)}>{a}</button>)}</div>
    {busy&&<p role="status" className="rounded-xl bg-violet-900/40 p-4">✦ NOVA is preparing your lesson…</p>}{error&&<p role="alert" className="text-red-300">{error}</p>}
    {result&&<div className="rounded-2xl bg-[#100d20] p-4 space-y-3"><FormattedAnswer text={result}/><button className={btn} onClick={()=>setSaved(s=>[...s,{title:topic,text:result}])}>Save to session notebook</button><button className={btn} onClick={speak}>Read aloud</button><button className={btn} onClick={()=>{if('speechSynthesis' in window)window.speechSynthesis.cancel();}}>Stop audio</button><input className={field} aria-label="Follow-up" placeholder="Ask a follow-up question" maxLength={500} value={follow} onChange={e=>setFollow(e.target.value)}/><button className={btn} disabled={busy} onClick={()=>dictate('follow')}>{listening?'■ Stop microphone':'🎙 Speak question'}</button><button className={btn} disabled={busy||!follow.trim()} onClick={()=>{void run(follow);setFollow('');}}>Ask follow-up</button></div>}
    {saved.length>0&&<div className="space-y-2"><h3>Session notebook ({saved.length})</h3>{saved.map((s,i)=><details key={i}><summary>{s.title}</summary><FormattedAnswer text={s.text}/></details>)}<button className={btn} onClick={()=>{const url=URL.createObjectURL(new Blob([saved.map(s=>s.title+'\n'+s.text).join('\n\n')],{type:'text/plain'}));const a=document.createElement('a');a.href=url;a.download='NOVA-academy-notes.txt';a.click();URL.revokeObjectURL(url);}}>Download notebook</button><button className={btn} onClick={()=>setSaved([])}>Clear notebook</button></div>}
  </div>;
}

export default function Home() {
  const [name, setName] = useState("");
  const [gender, setGender] = useState("");
  const [standard, setStandard] = useState("");
  const [board, setBoard] = useState("");
  const [language, setLanguage] = useState("English");
  const [started, setStarted] = useState(false);
  const [active, setActive] = useState("");
  const [image, setImage] = useState<{mimeType:string; data:string; name:string} | null>(null);
  const [reading, setReading] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<{role: "user" | "model"; text: string}[]>([]);

  const [saveChats, setSaveChats] = useState(false);
  const [notes, setNotes] = useState("");
  const [storageError, setStorageError] = useState(false);
  function restoreChats() {
    try {
      const saved = JSON.parse(localStorage.getItem("nova-local-chat-v1") || "[]");
      if (Array.isArray(saved)) setHistory(saved.filter(m => m && (m.role === "user" || m.role === "model") && typeof m.text === "string").slice(-10));
      setSaveChats(true);
    } catch { setStorageError(true); }
  }
  useEffect(() => {
    if (!saveChats) return;
    try { localStorage.setItem("nova-local-chat-v1", JSON.stringify(history)); } catch { /* Storage may be unavailable. */ }
  }, [history, saveChats]);
  function clearSavedChats() {
    try { localStorage.removeItem("nova-local-chat-v1"); } catch { setStorageError(true); }
    setSaveChats(false); setHistory([]); setAnswer(""); setNotes("");
  }

  const bottom = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(-1);
  useEffect(() => { if (active === "NOVA Brain") bottom.current?.scrollIntoView({behavior:"smooth", block:"end"}); }, [history, loading, answer, active]);
  async function copyAnswer(text: string, index: number) {
    try { await navigator.clipboard.writeText(text); setCopied(index); } catch { setCopied(-2); }
  }

  async function attachPhoto(file?: File) {
    if (!file) return;
    setImage(null); setAnswer("");
    if (! ["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 2 * 1024 * 1024) { setAnswer("Choose a JPG, PNG or WebP image up to 2 MB."); return; }
    setReading(true);
    try {
      const data = await new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result).split(",")[1]); reader.onerror = reject; reader.readAsDataURL(file); });
      setImage({mimeType:file.type, data, name:file.name});
    } catch { setAnswer("Could not read this photo."); } finally { setReading(false); }
  }
  async function askNova() {
    if ((!question.trim() && !image) || loading || reading) return;
    const prompt = question.trim() || "Explain and solve the question in this photo.";

    setLoading(true);
    setAnswer("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          history: history.slice(-10),
          message: `Student level: ${standard}. Board: ${board}. Answer in ${language}. Question: ${prompt}`,
          image: image ? {mimeType:image.mimeType, data:image.data} : undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "NOVA is temporarily unavailable.");
      }

      if (typeof data.answer !== "string") throw new Error("No answer received.");
      setAnswer(data.answer);
      setHistory(old => [...old, {role: "user", text: prompt + (image ? " [Photo attached]" : "")}, {role: "model", text: data.answer}].slice(-10) as typeof old);
      setQuestion(""); setImage(null);
    } catch (error) {
      setAnswer(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const field =
    "w-full rounded-2xl border border-white/15 bg-white/5 p-4 text-white outline-none focus:border-violet-400";

  return (
    <main className="min-h-screen bg-[#0b0818] text-white px-5 py-10 font-sans">
      <div className="mx-auto max-w-6xl">

        <header className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-3">
            <Image src={novaWings} alt="NOVA logo" width={96} height={96} className="rounded-xl shrink-0" priority />
            <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-[0.15em] text-violet-300">
              ✦ NOVA
            </h1>
            <p className="text-xs tracking-widest text-slate-400 mt-2">
              LEARN. EXPLORE. EVOLVE.
            </p>
            </div>
          </div>

          {started && (
            <button
              disabled={loading || reading}
              onClick={() => {
                setStarted(false);
                setSaveChats(false); setNotes("");
                setHistory([]);
                setActive("");
                setQuestion(""); setImage(null);
                setAnswer("");
              }}
              className="rounded-xl border border-white/20 px-4 py-2"
            >
              Log out
            </button>
          )}
        </header>

        {!started ? (
          <section className="mx-auto max-w-lg rounded-[32px] border border-violet-400/20 bg-gradient-to-br from-[#211638] to-[#100d20] p-8 shadow-2xl">

            <div className="text-center mb-8">
              <div className="text-6xl mb-5">✦</div>
              <p className="text-violet-300 text-sm tracking-widest">
                YOUR FUTURE STARTS HERE
              </p>
              <h2 className="text-4xl font-bold mt-3">
                Welcome to NOVA
              </h2>
              <p className="text-slate-400 mt-3">
                A universe of learning, made for you.
              </p>
            </div>

            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (name.trim() && standard && board) {
                  setStarted(true);
                }
              }}
            >
              <input
                className={field}
                placeholder="Your name"
                aria-label="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <select
                className={field}
                value={gender}
                aria-label="Gender"
                onChange={(e) => setGender(e.target.value)}
              >
                <option className="bg-[#211638]" value="">
                  Gender (optional)
                </option>
                {["Female", "Male", "Other", "Prefer not to say"].map((g) => (
                  <option className="bg-[#211638]" key={g}>
                    {g}
                  </option>
                ))}
              </select>

              <select
                className={field}
                value={standard}
                aria-label="Standard"
                onChange={(e) => setStandard(e.target.value)}
                required
              >
                <option className="bg-[#211638]" value="">
                  Select your standard
                </option>

                {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
                  <option className="bg-[#211638]" key={n} value={n}>
                    Standard {n}
                  </option>
                ))}

                <option className="bg-[#211638]">College</option>
              </select>

              <select
                className={field}
                value={board}
                aria-label="Education board"
                onChange={(e) => setBoard(e.target.value)}
                required
              >
                <option className="bg-[#211638]" value="">
                  Select your board
                </option>

                {["CBSE", "ICSE", "GSEB", "IB", "IGCSE", "State Board", "Other"].map((b) => (
                  <option className="bg-[#211638]" key={b}>
                    {b}
                  </option>
                ))}
              </select>

              <select
                className={field}
                value={language}
                aria-label="Preferred language"
                onChange={(e) => setLanguage(e.target.value)}
              >
                {["English", "Hindi", "Gujarati", "Marathi"].map((l) => (
                  <option className="bg-[#211638]" key={l}>
                    {l}
                  </option>
                ))}
              </select>

              <button className="w-full rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 p-4 font-bold hover:opacity-90">
                Begin My Journey →
              </button>

              <p className="text-center text-xs text-slate-400">
                Learn freely. Dream endlessly.
              </p>
            </form>
          </section>
        ) : (
          <>
            {!active && <>
            <section className="rounded-[32px] border border-violet-400/20 bg-gradient-to-r from-[#38205e] to-[#18132c] p-8 mb-8">

              <p className="text-violet-300 tracking-widest text-sm">
                YOUR LEARNING UNIVERSE
              </p>

              <h2 className="text-4xl font-bold mt-4">
                Hello, {name}! ✨
              </h2>

              <p className="text-slate-300 mt-3">
                {standard === "College" ? "College" : `Standard ${standard}`} · {board} · {language}
              </p>

              <p className="mt-6 text-lg">
                Every great discovery begins with curiosity.
              </p>
            </section>

            <h2 className="text-2xl font-semibold mb-5">
              Explore NOVA
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {modules.map((m) => (
                <button
                  key={m.name}
                  onClick={() => { setActive(m.name); window.scrollTo(0, 0); }}
                  className="rounded-3xl border border-white/10 bg-[#181326] p-6 text-left transition hover:-translate-y-1 hover:border-violet-400"
                >
                  <div className="text-4xl mb-5">{m.icon}</div>

                  <h3
                    className="text-xl font-bold"
                    style={{ color: m.color }}
                  >
                    {m.name}
                  </h3>

                  <p className="text-slate-400 mt-2 text-sm">
                    {m.desc}
                  </p>

                  <p className="mt-6 text-violet-300 text-sm">
                    Explore →
                  </p>
                </button>
              ))}
            </div>

            </>}
            {active && (
              <section className="mt-8 rounded-3xl border border-violet-400/20 bg-[#181326] p-8">

                <button onClick={() => setActive("")} className="mb-6 text-violet-300 underline">← Back to Dashboard</button>
                <h2 className="text-3xl font-bold">{active}</h2>

                {active === "NOVA Brain" ? (
                  <div className="mt-6 space-y-5">

                    <p className="text-slate-300">
                      Your personal AI tutor. Ask anything you want to learn! Do not share private information.
                    </p>

                    <div className="rounded-xl border border-white/15 p-3 space-y-2">
                      <p className="text-sm text-slate-300">Optional local chat storage: saved on this browser only. Avoid using it on shared devices. Photos themselves are not saved.</p>
                      <button disabled={loading || reading || saveChats} onClick={restoreChats} className="underline text-violet-300">{saveChats ? "Local saving enabled" : "Enable / restore saved chats"}</button>
                      <button disabled={loading || reading} onClick={clearSavedChats} className="ml-4 underline text-violet-300">Clear saved chats</button>
                      {storageError && <p role="alert">Browser storage unavailable.</p>}
                    </div>
                    <button disabled={loading || reading} onClick={() => {setHistory([]); setAnswer(""); setQuestion(""); setImage(null);}} className="text-violet-300 underline">New chat</button>
                    {history.map((m,i) => <div key={i} className={m.role === "user" ? "ml-auto max-w-[85%] rounded-2xl bg-violet-900/50 p-4" : "rounded-2xl border border-violet-400/20 bg-[#100d20] p-5"}><strong className="block mb-3 text-violet-300">{m.role === "user" ? "You" : "✦ NOVA AI"}</strong>{m.role === "model" ? <><FormattedAnswer text={m.text}/><button onClick={() => copyAnswer(m.text,i)} className="mt-4 rounded-lg border border-white/20 px-3 py-2 text-sm">{copied === i ? "Copied!" : "Copy answer"}</button></> : <p className="whitespace-pre-wrap break-words">{m.text}</p>}</div>)}
                    {copied === -2 && <p role="status">Copy unavailable. Select the answer text manually.</p>}
                    {loading && <p role="status" className="animate-pulse text-violet-300">✦ NOVA is thinking…</p>}
                    {answer && answer !== history[history.length-1]?.text && <p role="alert" className="text-red-300">{answer}</p>}
                    <div className="rounded-xl border border-violet-400/30 p-3 space-y-2">
                      <label className="block text-violet-300">📷 Attach homework photo (JPG, PNG, WebP; max 2 MB)
                        <input type="file" accept="image/jpeg,image/png,image/webp" disabled={loading || reading} className="block mt-2 w-full text-sm" onChange={e => {void attachPhoto(e.target.files?.[0]); e.target.value = "";}} />
                      </label>
                      <p className="text-xs text-slate-400">Photos are sent to the AI provider. Avoid faces and personal information.</p>
                      {reading && <p>Reading photo…</p>}
                      {image && <div><p className="break-all">{image.name}</p><button disabled={loading} onClick={()=>setImage(null)} className="underline">Remove photo</button></div>}
                    </div>
                    <textarea
                      className={field}
                      rows={5}
                      maxLength={2000}
                      disabled={loading || reading}
                      placeholder="Ask NOVA anything..."
                      aria-label="Ask NOVA"
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                    />

                    <button
                      onClick={askNova}
                      disabled={loading || reading || (!question.trim() && !image)}
                      className="w-full rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 p-4 font-bold disabled:opacity-50"
                    >
                      {loading ? "NOVA is thinking..." : "✦ Ask NOVA"}
                    </button>

                    <div className="rounded-xl border border-white/15 p-4 space-y-3">
                      <h3 className="font-bold text-violet-300">Smart revision notes</h3>
                      <button disabled={loading || reading || !history.length} onClick={() => setQuestion("Create concise revision notes from our previous discussion, with key definitions and 3 practice questions.")} className="rounded-lg bg-violet-700 px-3 py-2">Prepare AI notes prompt</button>
                      <p className="text-xs text-slate-400">Click Ask NOVA to generate notes, then copy useful points into your notebook below.</p>
                      <textarea aria-label="Personal notes" className={field} rows={4} value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Your personal revision notes (this session)" />
                      <button disabled={!notes.trim()} onClick={()=>{const url=URL.createObjectURL(new Blob([notes],{type:"text/plain"})); const a=document.createElement("a"); a.href=url; a.download="NOVA-notes.txt"; a.click(); URL.revokeObjectURL(url);}} className="underline text-violet-300">Download notes</button>
                    </div>
                    <div ref={bottom}/>
                  </div>
                ) : active === "NOVA Academy" ? (
                  <Academy standard={standard} board={board} language={language}/>
                ) : (
                  <p className="mt-4 text-slate-300">
                    This learning module is under development.
                  </p>
                )}

                {active === "NOVA Lab" && (
                  <p className="mt-4 text-cyan-300">
                    Planned daily allowance: 7 free diagrams.
                  </p>
                )}

                <button
                  onClick={() => setActive("")}
                  className="mt-6 rounded-xl bg-violet-600 px-5 py-3"
                >
                  Back to Dashboard
                </button>

              </section>
            )}
          </>
        )}

        <footer className="text-center text-slate-500 text-sm mt-12">
          NOVA © 2026 · Education for everyone
        </footer>

      </div>
    </main>
  );
}
