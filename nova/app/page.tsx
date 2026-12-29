
"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {classroomPath} from "./live-classroom/classroom-route";
import {learningPath,quizPath} from "./quiz/quiz-route";
import {Brain} from "./studio";
import Lab from "./lab";
import {PremiumPanel} from "./premium";
import Skills from "./skills";
import {Career, Exam} from "./future";
import {Projects, Wellbeing} from "./growth";
import novaWings from "./nova-wings.webp";

const modules = [
  { icon: "📚", name: "NOVA Academy", desc: "Learn every subject", color: "#a78bfa" },
  { icon: "🧠", name: "NOVA Brain", desc: "Your personal AI tutor", color: "#f9a8d4" },
  { icon: "📘", name: "Experiment Book", desc: "Class-wise science practicals", color: "#67e8f9" },
  { icon: "🌟", name: "NOVA Skills", desc: "Build real-world skills", color: "#86efac" },
  { icon: "🚀", name: "NOVA Career", desc: "Discover your future", color: "#fdba74" },
  { icon: "📝", name: "Exam Center", desc: "Prepare with confidence", color: "#fde68a" },
  { icon: "💡", name: "NOVA Projects", desc: "Premium preview · ₹149/month planned", color: "#93c5fd" },
  { icon: "🌱", name: "NOVA Wellbeing", desc: "Grow at your own pace", color: "#99f6e4" },
];

export default function Home() {
  const [name, setName] = useState("");
  const [gender, setGender] = useState("");
  const [standard, setStandard] = useState("");
  const [board, setBoard] = useState("");
  const [language, setLanguage] = useState("English");
  const [started, setStarted] = useState(false);
  const [active, setActive] = useState("");
  const [light, setLight] = useState(false);
  const [parentName, setParentName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [otp, setOtp] = useState("");
  const [sent, setSent] = useState(false);
  const [verified, setVerified] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [session, setSession] = useState<{access_token:string;user:{id:string}} | null>(null);
  const [rating,setRating]=useState(0);
  const [category,setCategory]=useState("review");
  const [feedback,setFeedback]=useState("");
  const [feedbackStatus,setFeedbackStatus]=useState("");
  const [feedbackBusy,setFeedbackBusy]=useState(false);
  async function submitFeedback(){
    if(!session || !verified || feedbackBusy || !rating || !feedback.trim()) return;
    setFeedbackBusy(true); setFeedbackStatus("");
    try { await authRequest("/rest/v1/nova_feedback",{user_id:session.user.id,rating,category,module:active || null,message:feedback.trim(),language},session.access_token); setFeedback("");setRating(0);setFeedbackStatus("Thank you for helping NOVA grow!"); }
    catch {setFeedbackStatus("Could not save feedback. Please sign in again and retry.");} finally {setFeedbackBusy(false);}
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  async function authRequest(path: string, body: object, token?: string, method = "POST") {
    if (!url || !key) throw new Error("Login configuration missing.");
    const res = await fetch(url + path, {method, headers: {apikey: key, "Content-Type": "application/json", ...(token ? {Authorization: `Bearer ${token}`} : {}), ...(path.includes("/rest/") ? {Prefer: "resolution=merge-duplicates,return=minimal"} : {})}, body: JSON.stringify(body)});
    if (!res.ok) throw new Error("Request failed. Please check your details or try again later.");
    return res.status === 204 || res.headers.get("content-length") === "0" ? null : await res.text().then(t => t ? JSON.parse(t) : null);
  }
  function resetVerification() { setSession(null); setRating(0); setFeedback(""); setFeedbackStatus(""); setVerified(false); setSent(false); setOtp(""); setNotice(""); }
  async function sendCode() {
    if (busy || !consent || !parentName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {setNotice("Parent name, valid email and consent are required."); return;}
    setBusy(true); setVerified(false);
    try { await authRequest("/auth/v1/otp", {email: email.trim(), create_user: true}); setSent(true); setNotice("Check your email for the verification code."); } catch(e) {setNotice(e instanceof Error ? e.message : "Could not send code.");} finally {setBusy(false);}
  }
  async function verifyCode() {
    if (busy || !sent || !consent || !otp.trim()) return;
    setBusy(true);
    try {
      const session = await authRequest("/auth/v1/verify", {email: email.trim(), token: otp.trim(), type: "email"});
      if (!session?.access_token || !session?.user?.id) throw new Error("Verification failed.");
      await authRequest("/rest/v1/nova_parents?on_conflict=id", {id: session.user.id, full_name: parentName.trim(), phone: phone.trim() || null, language}, session.access_token);
      setSession(session); setVerified(true); setNotice("Parent email verified. You can begin your journey."); setOtp("");
    } catch(e) {setNotice(e instanceof Error ? e.message : "Verification failed.");} finally {setBusy(false);}
  }

  useEffect(() => { try { setLight(localStorage.getItem("nova-theme") === "light"); } catch {} }, []);
  function toggleTheme() { const next = !light; setLight(next); try { localStorage.setItem("nova-theme", next ? "light" : "dark"); } catch {} }
  const field =
    "w-full rounded-2xl border border-white/15 bg-white/5 p-4 text-white outline-none focus:border-violet-400";

  return (
    <main data-theme={light ? "light" : "dark"} className="nova-shell nova-home min-h-screen text-white px-4 sm:px-6 py-5 sm:py-8 font-sans">
      <div className="mx-auto max-w-6xl">

        <header className="nova-home-header flex flex-wrap items-center justify-between gap-3 mb-7 sm:mb-10">
          <div className="flex items-center gap-3">
            <Image src={novaWings} alt="NOVA logo" width={96} height={96} className="rounded-2xl shrink-0 w-14 h-14 sm:w-20 sm:h-20" priority />
            <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-[0.15em] text-violet-300">
              ✦ NOVA
            </h1>
            <p className="text-xs text-slate-400 mt-1">Founded by Riddhima Joshi</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={toggleTheme} aria-pressed={light} className="nova-theme rounded-xl border border-white/20 px-4 py-2">{light ? "☾ Dark" : "☀ Light"}</button>
          <Link href={learningPath(standard)} prefetch={false} className="rounded-xl bg-violet-300 px-4 py-2 font-semibold text-[#231648]">Study Space</Link>
          {started && <Link href={classroomPath(standard)} prefetch={false} className="rounded-xl bg-violet-600 px-4 py-2 font-semibold text-white">Video Classroom</Link>}
          {started && <a href="#nova-feedback" className="rounded-xl border border-violet-400/40 px-4 py-2">★ Feedback</a>}
          {started && (
            <button
              onClick={() => {
                setStarted(false); resetVerification(); setConsent(false); setParentName(""); setEmail(""); setPhone("");
                setActive("");
              }}
              className="rounded-xl border border-white/20 px-4 py-2"
            >
              Log out
            </button>
          )}
          </div>
        </header>

        {!started ? (
          <section className="nova-onboarding">
            <div className="nova-intro">
              <div className="nova-intro-mark" aria-hidden="true">✦</div>
              <h2>Welcome to <span>NOVA.</span></h2>
              <p>Learn at your own pace, understand every chapter and build confidence.</p>
              <div className="nova-intro-features">
                <div><span aria-hidden="true">▶</span><div><strong>Chapter videos</strong><small>Watch, ask doubts and revise.</small></div></div>
                <div><span aria-hidden="true">✦</span><div><strong>Ask NOVA</strong><small>Get help with tricky concepts.</small></div></div>
                <div><span aria-hidden="true">✓</span><div><strong>Practice & focus</strong><small>Quizzes and distraction-free study.</small></div></div>
              </div>
            </div>
            <div className="nova-welcome nova-onboarding-card">
              <div className="nova-form-heading">
                <h3>Set up your study space</h3>
                <p>Choose your class, board and preferred language.</p>
              </div>

            <form
              className="nova-setup-form space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (name.trim() && standard && board && verified && consent && !busy) {
                  setStarted(true);
                }
              }}
            >
              <label className="nova-field-label">Name<input
                className={field}
                placeholder="Your name"
                aria-label="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              /></label>

              <label className="nova-field-label">Gender (optional)<select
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
              </select></label>

              <div className="nova-paired-fields"><label className="nova-field-label">Class<select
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
              </select></label>

              <label className="nova-field-label">Board<select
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
              </select></label></div>

              <label className="nova-field-label">Language<select
                className={field}
                value={language}
                aria-label="Preferred language"
                onChange={(e) => {setLanguage(e.target.value); resetVerification();}}
              >
                {["English", "Hindi", "Gujarati", "Marathi"].map((l) => (
                  <option className="bg-[#211638]" key={l}>
                    {l}
                  </option>
                ))}
              </select></label>

              <section className="nova-parent-panel rounded-2xl border border-violet-400/30 p-4 space-y-3">
                <h3 className="text-xl font-bold text-violet-300">Parent Verification</h3>
                <p className="text-sm text-slate-300">Setup preview: adult test accounts only. Do not enter real student information. Parent contact details are used for account access, not marketing.</p>
                <input className={field} aria-label="Parent full name" placeholder="Parent full name" value={parentName} disabled={busy} onChange={e=>{setParentName(e.target.value);resetVerification();}} required />
                <input className={field} type="email" aria-label="Parent email" placeholder="Parent email" value={email} disabled={busy} onChange={e=>{setEmail(e.target.value);resetVerification();}} required />
                <input className={field} type="tel" aria-label="Parent phone optional" placeholder="Parent phone (optional)" value={phone} disabled={busy} onChange={e=>{setPhone(e.target.value);resetVerification();}} />
                <label className="flex gap-2 text-sm"><input type="checkbox" checked={consent} disabled={busy} onChange={e=>{setConsent(e.target.checked);resetVerification();}} required /> I am an adult parent or guardian and agree to this test account and storage of my contact details.</label>
                {!verified && <button type="button" disabled={busy || !consent} onClick={sendCode} className="w-full rounded-xl bg-violet-700 p-3 disabled:opacity-40">{sent ? "Resend OTP" : "Send OTP"}</button>}
                {sent && !verified && <><input className={field} inputMode="numeric" autoComplete="one-time-code" aria-label="Email OTP" placeholder="Enter email OTP" value={otp} disabled={busy} onChange={e=>setOtp(e.target.value)} /><button type="button" disabled={busy || !otp.trim()} onClick={verifyCode} className="w-full rounded-xl bg-violet-700 p-3 disabled:opacity-40">Verify OTP</button></>}
                <p role="status" className="text-sm text-violet-200">{busy ? "Please wait…" : notice}</p>
              </section>
              <button disabled={!verified || !consent || busy} className="w-full rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 p-4 font-bold hover:opacity-90 disabled:opacity-40">
                Begin My Journey →
              </button>

              <Link href={learningPath(standard)} prefetch={false} className="nova-secondary-link block text-center rounded-xl p-3 font-bold">Explore NOVA Study Space →</Link>
            </form>
            </div>
          </section>
        ) : (
          <>
            {!active && <>
            
            <section className="rounded-[32px] border border-violet-400/20 bg-gradient-to-r from-[#38205e] to-[#18132c] p-5 sm:p-8 mb-8 nova-hero">

              <p className="text-violet-300 tracking-widest text-sm">
                YOUR LEARNING UNIVERSE
              </p>

              <h2 className="text-3xl sm:text-4xl font-bold mt-4 break-words">
                Hello, {name}! ✨
              </h2>

              <p className="text-slate-300 mt-3">
                {standard === "College" ? "College" : `Standard ${standard}`} · {board} · {language}
              </p>

              <p className="mt-6 text-lg">
                Every great discovery begins with curiosity.
              </p>
            </section>

            <Link href={classroomPath(standard)} prefetch={false} className="nova-classroom-card group flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6 rounded-3xl border border-violet-400/50 bg-gradient-to-br from-[#322c62] to-[#182b3e] p-5 sm:p-7 shadow-xl"><div><h3 className="text-2xl sm:text-3xl font-bold text-white">Video Classroom</h3><p className="mt-2 text-slate-200">Watch published chapter videos, ask doubts and revise with notes.</p><p className="mt-3 text-emerald-200 text-sm font-semibold">Class 1–12 · Video lessons</p></div><span className="shrink-0 rounded-xl bg-violet-400 px-5 py-3 text-center font-bold text-[#171026] group-hover:bg-violet-300">Enter classroom →</span></Link>
            <div className="nova-quick-links grid sm:grid-cols-3 gap-3 mb-6"><Link href={learningPath(standard)} prefetch={false} className="rounded-2xl border border-violet-400/40 p-4 font-bold text-violet-200">Study Space →</Link><Link href={quizPath(standard)} prefetch={false} className="rounded-2xl border border-emerald-400/40 p-4 font-bold text-emerald-200">Quiz Lab →</Link><Link href="/focus" prefetch={false} className="rounded-2xl border border-amber-400/40 p-4 font-bold text-amber-200">Focus Studio →</Link></div><div className="mb-5"><p className="nova-eyebrow">YOUR SPACE TO GROW</p><h2 className="text-2xl font-semibold">Explore NOVA</h2><p className="text-slate-400 mt-1">Choose a world to explore today.</p></div>

            {[{title:"Study & practice",hi:"पढ़ाई और अभ्यास",gu:"અભ્યાસ અને પ્રેક્ટિસ",names:["NOVA Academy","NOVA Brain","Exam Center"]},{title:"Explore & grow",hi:"खोजें और सीखें",gu:"શોધો અને શીખો",names:["Experiment Book","NOVA Skills","NOVA Career","NOVA Wellbeing"]}].map(group=><section key={group.title} className="mb-7"><h3 className="nova-group-heading text-xl font-bold mb-3">{language==="Hindi"?group.hi:language==="Gujarati"?group.gu:group.title}</h3><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {modules.filter(m=>group.names.includes(m.name)).map((m) => (
                <button
                  key={m.name}
                  style={{borderColor:m.color+"55",background:`linear-gradient(145deg, ${m.color}20, #17142d 75%)`}}
                  onClick={() => { if(m.name === "NOVA Academy"){window.location.assign(learningPath(standard || "6"));return;} setActive(m.name); window.scrollTo(0, 0); }}
                  className="nova-module rounded-3xl border p-3 sm:p-6 text-left transition hover:-translate-y-1 min-w-0"
                >
                  <div className="nova-module-icon text-3xl sm:text-4xl mb-3">{m.icon}</div>

                  <h3
                    className="text-base sm:text-xl font-bold break-words"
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
            </div></section>)}
            <button className="rounded-xl border border-violet-400/30 px-4 py-2 text-violet-200" onClick={()=>{setActive("NOVA Premium");window.scrollTo(0,0);}}>NOVA Premium →</button>
            </>}
            {active && (
              <section key={active} className="nova-content mt-4 rounded-3xl border border-violet-400/20 bg-[#181326] p-3 sm:p-8 min-w-0">

                <button onClick={() => setActive("")} className="mb-6 text-violet-300 underline">← Back to Dashboard</button>
                <div className="nova-module-heading"><span aria-hidden="true">{modules.find(m => m.name === active)?.icon}</span><div><h2 className="text-2xl sm:text-3xl font-bold">{active}</h2><p className="text-slate-400">{modules.find(m => m.name === active)?.desc}</p></div></div>

                {active === "NOVA Premium" ? <PremiumPanel language={language} onProjects={()=>setActive("NOVA Projects")}/> : active === "NOVA Brain" ? <Brain standard={standard} board={board} language={language}/> : active === "NOVA Academy" ? <Link href={learningPath(standard || "6")} className="inline-block mt-3 rounded-xl bg-violet-600 px-4 py-3 text-white">Open Study Space →</Link> : active === "Experiment Book" ? <Lab standard={standard} board={board} language={language}/> : active === "NOVA Skills" ? <Skills standard={standard} language={language}/> : active === "NOVA Career" ? <Career standard={standard} board={board} language={language}/> : active === "Exam Center" ? <Exam standard={standard} board={board} language={language}/> : active === "NOVA Projects" ? <Projects standard={standard} board={board} language={language}/> : active === "NOVA Wellbeing" ? <Wellbeing standard={standard} board={board} language={language}/> : <p className="mt-4 text-slate-300">This learning module is under development.</p>}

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

        {started && verified && <section id="nova-feedback" className="mt-8 mx-auto max-w-lg rounded-3xl border border-violet-400/30 bg-[#181326] p-5 space-y-4 text-white"><h2 className="text-xl font-bold text-violet-300">Help NOVA Grow</h2><p>Rate your experience. Please do not include personal or sensitive information.</p><div className="flex gap-2">{[1,2,3,4,5].map(n=><button key={n} type="button" aria-label={`${n} stars`} aria-pressed={rating===n} onClick={()=>setRating(n)} className={`text-3xl ${n<=rating?"text-yellow-400":"text-slate-400"}`}>{n<=rating?"★":"☆"}</button>)}</div><select aria-label="Feedback category" className={field+" bg-[#211638]"} value={category} onChange={e=>setCategory(e.target.value)}>{[["review","Review"],["suggestion","Suggestion"],["bug","Report a problem"],["improvement","Upgrade request"]].map(([v,l])=><option className="bg-[#211638]" key={v} value={v}>{l}</option>)}</select><textarea aria-label="Feedback" className={field} maxLength={2000} rows={4} placeholder="Share your ideas..." value={feedback} onChange={e=>setFeedback(e.target.value)}/><button type="button" disabled={feedbackBusy || !rating || !feedback.trim()} onClick={submitFeedback} className="w-full rounded-xl bg-violet-600 p-3 font-bold disabled:opacity-40">Submit Feedback</button><p role="status">{feedbackStatus}</p></section>}
        <footer className="text-center text-slate-500 text-sm mt-12">
          NOVA © 2026 · <strong>Founded by Riddhima Joshi</strong> · Education for everyone<br/><span className="text-xs">Your curiosity. Your journey. Your universe.</span>
        </footer>

      </div>
    </main>
  );
}
