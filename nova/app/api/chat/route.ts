import { NextResponse } from "next/server";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const { message, history, image, images } = await request.json();
    const photos = images === undefined ? (image ? [image] : []) : images;
    if (!Array.isArray(photos) || photos.length > 10 || photos.some(p => !p || !["image/jpeg","image/png","image/webp"].includes(p.mimeType) || typeof p.data !== "string" || p.data.length > 2796204 || !/^[A-Za-z0-9+/]+={0,2}$/.test(p.data)) || photos.reduce((n,p)=>n+p.data.length,0)>3700000) return NextResponse.json({error:"Invalid photos or total upload too large."},{status:400});
    if (image !== undefined && (!image || !["image/jpeg", "image/png", "image/webp"].includes(image.mimeType) || typeof image.data !== "string" || image.data.length > 2796204 || !/^[A-Za-z0-9+/]+={0,2}$/.test(image.data))) {
      return NextResponse.json({error:"Invalid photo. Use JPG, PNG or WebP up to 2 MB."}, {status:400});
    }

    if (typeof message !== "string" || !message.trim() || message.length > 6000) {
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

    const models = [...new Set([process.env.GEMINI_MODEL || "gemini-flash-lite-latest", "gemini-flash-lite-latest"])];
    let lastStatus = 503;
    for (const model of [...models, models[0]]) {
    let response: Response;
    try { response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        signal: AbortSignal.timeout(15000),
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
Never invent facts. Admit uncertainty. Do not solicit personal information. Keep responses suitable for children; encourage trusted adult support for serious safety or wellbeing concerns.`
              }
            ]
          },
          generationConfig: { maxOutputTokens: 2048 },
          contents: [
            ...(Array.isArray(history) ? history.slice(-10).filter((m) => m && (m.role === "user" || m.role === "model") && typeof m.text === "string").map((m) => ({role: m.role, parts: [{text: m.text.slice(0, 4000)}]})) : []),
            {
              role: "user",
              parts: [{ text: message }, ...photos.map(p => ({inlineData: {mimeType:p.mimeType,data:p.data}}))]
            }
          ]
        })
      }
    ); } catch { lastStatus = 503; continue; }

    if (!response.ok) {
      console.error("Gemini status:", response.status, "model:", model);
      lastStatus = response.status;
      if ([404,429,500,502,503,504].includes(lastStatus)) { await new Promise(r => setTimeout(r, 400)); continue; }

      return NextResponse.json(
        { error: response.status === 429 ? "AI usage limit reached. Try again later." : response.status === 404 ? "AI model unavailable. Check GEMINI_MODEL in Vercel." : "NOVA AI is temporarily unavailable." },
        { status: 502 }
      );
    }

    const data = await response.json();

    const answer = data.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text || "")
      .join("\n");

    if (answer) return NextResponse.json({answer});
    }
    return NextResponse.json({error: lastStatus === 429 ? "Free AI usage limit reached. Try again later." : "AI provider is busy or unavailable. Please try again shortly."}, {status:503});

  } catch {
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}