
"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import {Brain, AcademyStudio} from "./studio";
import Lab from "./lab";
import Skills from "./skills";
import {Career, Exam} from "./future";
import {Projects, Wellbeing} from "./growth";
import novaWings from "./nova-wings.webp";

const modules = [
  { icon: "📚", name: "NOVA Academy", desc: "Learn every subject", color: "#a78bfa" },
  { icon: "🧠", name: "NOVA Brain", desc: "Your personal AI tutor", color: "#f9a8d4" },
  { icon: "🔬", name: "NOVA Lab", desc: "Explore science and diagrams", color: "#67e8f9" },
  { icon: "🌟", name: "NOVA Skills", desc: "Build real-world skills", color: "#86efac" },
  { icon: "🚀", name: "NOVA Career", desc: "Discover your future", color: "#fdba74" },
  { icon: "📝", name: "Exam Center", desc: "Prepare with confidence", color: "#fde68a" },
  { icon: "💡", name: "NOVA Projects", desc: "Turn ideas into reality", color: "#93c5fd" },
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
  useEffect(() => { try { setLight(localStorage.getItem("nova-theme") === "light"); } catch {} }, []);
  function toggleTheme() { const next = !light; setLight(next); try { localStorage.setItem("nova-theme", next ? "light" : "dark"); } catch {} }
  const field =
    "w-full rounded-2xl border border-white/15 bg-white/5 p-4 text-white outline-none focus:border-violet-400";

  return (
    <main data-theme={light ? "light" : "dark"} className="nova-shell min-h-screen text-white px-3 sm:px-6 py-5 sm:py-10 font-sans">
      <div className="mx-auto max-w-6xl">

        <header className="flex flex-wrap items-center justify-between gap-3 mb-7 sm:mb-12">
          <div className="flex items-center gap-3">
            <Image src={novaWings} alt="NOVA logo" width={96} height={96} className="rounded-2xl shrink-0 w-14 h-14 sm:w-20 sm:h-20" priority />
            <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-[0.15em] text-violet-300">
              ✦ NOVA
            </h1>
            <p className="text-xs tracking-widest text-slate-400 mt-2">
              LEARN. EXPLORE. EVOLVE.
            </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={toggleTheme} aria-pressed={light} className="nova-theme rounded-xl border border-white/20 px-4 py-2">{light ? "☾ Dark" : "☀ Light"}</button>
          {started && (
            <button
              onClick={() => {
                setStarted(false);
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
          <section className="mx-auto max-w-lg rounded-[32px] border border-violet-400/20 bg-gradient-to-br from-[#211638] to-[#100d20] p-5 sm:p-8 shadow-2xl nova-welcome">

            <div className="text-center mb-8">
              <div className="nova-star text-6xl mb-5">✦</div>
              <p className="text-violet-300 text-sm tracking-widest">
                YOUR FUTURE STARTS HERE
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold mt-3">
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

            <div className="mb-5"><p className="nova-eyebrow">YOUR SPACE TO GROW</p><h2 className="text-2xl font-semibold">Explore NOVA</h2><p className="text-slate-400 mt-1">Choose a world to explore today.</p></div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {modules.map((m) => (
                <button
                  key={m.name}
                  style={{borderColor:m.color+"55",background:`linear-gradient(145deg, ${m.color}20, #17142d 75%)`}}
                  onClick={() => { setActive(m.name); window.scrollTo(0, 0); }}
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
            </div>

            </>}
            {active && (
              <section key={active} className="nova-content mt-4 rounded-3xl border border-violet-400/20 bg-[#181326] p-3 sm:p-8 min-w-0">

                <button onClick={() => setActive("")} className="mb-6 text-violet-300 underline">← Back to Dashboard</button>
                <div className="nova-module-heading"><span aria-hidden="true">{modules.find(m => m.name === active)?.icon}</span><div><h2 className="text-2xl sm:text-3xl font-bold">{active}</h2><p className="text-slate-400">{modules.find(m => m.name === active)?.desc}</p></div></div>

                {active === "NOVA Brain" ? <Brain standard={standard} board={board} language={language}/> : active === "NOVA Academy" ? <AcademyStudio standard={standard} board={board} language={language}/> : active === "NOVA Lab" ? <Lab standard={standard} board={board} language={language}/> : active === "NOVA Skills" ? <Skills standard={standard} language={language}/> : active === "NOVA Career" ? <Career standard={standard} board={board} language={language}/> : active === "Exam Center" ? <Exam standard={standard} board={board} language={language}/> : active === "NOVA Projects" ? <Projects standard={standard} board={board} language={language}/> : active === "NOVA Wellbeing" ? <Wellbeing standard={standard} board={board} language={language}/> : <p className="mt-4 text-slate-300">This learning module is under development.</p>}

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
          NOVA © 2026 · Education for everyone<br/><span className="text-xs">Your curiosity. Your journey. Your universe.</span>
        </footer>

      </div>
    </main>
  );
}
