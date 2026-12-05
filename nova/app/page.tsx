
"use client";

import { useState } from "react";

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

export default function Home() {
  const [name, setName] = useState("");
  const [gender, setGender] = useState("");
  const [standard, setStandard] = useState("");
  const [board, setBoard] = useState("");
  const [language, setLanguage] = useState("English");
  const [started, setStarted] = useState(false);
  const [active, setActive] = useState("");
"use client";

import { useState } from "react";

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

export default function Home() {
  const [name, setName] = useState("");
  const [gender, setGender] = useState("");
  const [standard, setStandard] = useState("");
  const [board, setBoard] = useState("");
  const [language, setLanguage] = useState("English");
  const [started, setStarted] = useState(false);
  const [active, setActive] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  async function askNova() {
    if (!question.trim() || loading) return;

    setLoading(true);
    setAnswer("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: `Explain in ${language} for a student in ${standard}, studying under ${board}. Question: ${question}`,
        }),
      });

      const data = await response.json();

      setAnswer(
        response.ok
          ? data.answer || "No answer received."
          : data.error || "Please try again."
      );
    } catch {
      setAnswer("Unable to connect. Please try again.");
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
          <div>
            <h1 className="text-3xl font-bold tracking-[0.3em] text-violet-300">
              ✦ NOVA
            </h1>
            <p className="text-xs tracking-widest text-slate-400 mt-2">
              LEARN. EXPLORE. EVOLVE.
            </p>
          </div>

          {started && (
            <button
              disabled={loading}
              onClick={() => {
                setStarted(false);
                setActive("");
                setQuestion("");
                setAnswer("");
              }}
              className="rounded-xl border border-white/20 px-4 py-2 disabled:opacity-50"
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
                if (name.trim()) setStarted(true);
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
                  onClick={() => setActive(m.name)}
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

            {active && (
              <section className="mt-8 rounded-3xl border border-violet-400/20 bg-[#181326] p-8">
                <h2 className="text-3xl font-bold">{active}</h2>

                {active === "NOVA Brain" ? (
                  <div className="mt-6 space-y-5">

                    <p className="text-violet-300">
                      Your personal AI tutor is here!
                    </p>

                    <p className="text-slate-400 text-sm">
                      Ask questions, understand difficult concepts and learn at your own pace.
                    </p>

                    <textarea
                      className={field}
                      rows={4}
                      aria-label="Ask NOVA"
                      placeholder="Ask NOVA anything..."
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                    />

                    <button
                      onClick={askNova}
                      disabled={loading || !question.trim()}
                      className="w-full rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 p-4 font-bold disabled:opacity-50"
                    >
                      {loading ? "NOVA is thinking..." : "✦ Ask NOVA"}
                    </button>

                    {answer && (
                      <div className="rounded-2xl border border-violet-400/20 bg-[#100d20] p-6">
                        <h3 className="mb-4 font-bold text-violet-300">
                          ✦ NOVA AI
                        </h3>
                        <p className="whitespace-pre-wrap leading-relaxed">
                          {answer}
                        </p>
                      </div>
                    )}

                  </div>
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
                  Close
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
  const field =
    "w-full rounded-2xl border border-white/15 bg-white/5 p-4 text-white outline-none focus:border-violet-400";

  return (
    <main className="min-h-screen bg-[#0b0818] text-white px-5 py-10 font-sans">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between mb-12">
          <div>
            <h1 className="text-3xl font-bold tracking-[0.3em] text-violet-300">
              ✦ NOVA
            </h1>
            <p className="text-xs tracking-widest text-slate-400 mt-2">
              LEARN. EXPLORE. EVOLVE.
            </p>
          </div>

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
                if (name.trim()) setStarted(true);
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
                <option className="bg-[#211638]" value="">Gender (optional)</option>
                {["Female", "Male", "Other", "Prefer not to say"].map((g) => (
                  <option className="bg-[#211638]" key={g}>{g}</option>
                ))}
              </select>

              <select
                className={field}
                value={standard}
                aria-label="Standard"
                onChange={(e) => setStandard(e.target.value)}
                required
              >
                <option className="bg-[#211638]" value="">Select your standard</option>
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
                <option className="bg-[#211638]" value="">Select your board</option>
                {["CBSE", "ICSE", "GSEB", "IB", "IGCSE", "State Board", "Other"].map((b) => (
                  <option className="bg-[#211638]" key={b}>{b}</option>
                ))}
              </select>

              <select
                className={field}
                value={language}
                aria-label="Preferred language"
                onChange={(e) => setLanguage(e.target.value)}
              >
                {["English", "Hindi", "Gujarati", "Marathi"].map((l) => (
                  <option className="bg-[#211638]" key={l}>{l}</option>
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
            <section className="rounded-[32px] border border-violet-400/20 bg-gradient-to-r from-[#38205e] to-[#18132c] p-8 mb-8">
              <p className="text-violet-300 tracking-widest text-sm">
                YOUR LEARNING UNIVERSE
              </p>
              <h2 className="text-4xl font-bold mt-4">
                Hello, {name}! ✨
              </h2>
              <p className="text-slate-300 mt-3">
                Standard {standard} · {board} · {language}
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
                  onClick={() => setActive(m.name)}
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

            {active && (
              <section className="mt-8 rounded-3xl border border-violet-400/20 bg-[#181326] p-8">
                <h2 className="text-3xl font-bold">{active}</h2>
                <p className="mt-4 text-slate-300">
                  This learning module is under development.
                </p>

                {active === "NOVA Lab" && (
                  <p className="mt-4 text-cyan-300">
                    Planned daily allowance: 7 free diagrams.
                  </p>
                )}

                <button
                  onClick={() => setActive("")}
                  className="mt-6 rounded-xl bg-violet-600 px-5 py-3"
                >
                  Close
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
