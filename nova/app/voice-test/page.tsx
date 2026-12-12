"use client";

import { useState } from "react";

export default function VoiceTest() {
  const [audio, setAudio] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  const languages = [
    ["English", "Hello! Welcome to NOVA Study."],
    ["Hindi", "नमस्ते! आज हम विज्ञान सीखेंगे।"],
    ["Gujarati", "નમસ્તે! આજે આપણે વિજ્ઞાન શીખીશું."],
    ["Marathi", "नमस्कार! आज आपण विज्ञान शिकणार आहोत."]
  ];

  async function test(language: string, text: string) {
    setBusy(true);
    setStatus("Generating " + language + " voice...");

    if (audio) URL.revokeObjectURL(audio);
    setAudio("");

    try {
      const response = await fetch("/api/voice", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ text })
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const blob = await response.blob();
      setAudio(URL.createObjectURL(blob));
      setStatus(language + " voice ready! Press Play.");
    } catch (error) {
      setStatus("Error: " + String(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#100d20] text-white p-6">
      <div className="max-w-xl mx-auto space-y-5">
        <h1 className="text-3xl font-bold text-violet-300">
          NOVA Voice Test
        </h1>

        <p>Test all four languages on your device.</p>

        {languages.map(([language, text]) => (
          <button
            key={language}
            disabled={busy}
            onClick={() => test(language, text)}
            className="block w-full rounded-xl bg-violet-700 p-4 disabled:opacity-50"
          >
            Play {language} Voice
          </button>
        ))}

        <p role="status">{status}</p>

        {audio && (
          <audio
            key={audio}
            src={audio}
            controls
            className="w-full"
          />
        )}

        <a href="/" className="text-violet-300">
          Back to NOVA
        </a>
      </div>
    </main>
  );
}
