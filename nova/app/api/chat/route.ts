import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { message } = await request.json();

    if (typeof message !== "string" || !message.trim()) {
      return NextResponse.json(
        { error: "Please enter a question." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "NOVA AI is not configured yet." },
        { status: 503 }
      );
    }

    const model =
      process.env.GEMINI_MODEL || "gemini-flash-latest";

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text: `You are NOVA, a friendly and intelligent AI tutor for students.

Explain concepts clearly and step by step.
Adapt explanations to the student's learning level.
Help with mathematics, science, languages, coding,
revision, exams and study planning.
Support English, Hindi, Gujarati and Marathi.
Encourage understanding instead of memorization.
Be supportive, accurate and age-appropriate.
Never invent facts. Admit uncertainty.`
              }
            ]
          },
          contents: [
            {
              role: "user",
              parts: [{ text: message }]
            }
          ]
        })
      }
    );

    if (!response.ok) {
      console.error("Gemini status:", response.status);

      return NextResponse.json(
        { error: "NOVA AI is temporarily unavailable." },
        { status: 502 }
      );
    }

    const data = await response.json();

    const answer = data.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text || "")
      .join("\n");

    return NextResponse.json({
      answer: answer || "Please try another question."
    });

  } catch {
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}