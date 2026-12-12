import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const { text } = await req.json();

    if (typeof text !== "string" ||
        !text.trim() || text.length > 2500) {
      return NextResponse.json(
        { error: "Invalid text length" },
        { status: 400 }
      );
    }

    const key = process.env.GEMINI_API_KEY;

    if (!key) {
      return NextResponse.json(
        { error: "Voice API not configured" },
        { status: 503 }
      );
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:streamGenerateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": key
        },
        body: JSON.stringify({
          contents: [{
            role: "user",
            parts: [{
              text: "## Transcript:\n" + text
            }]
          }],
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: "Fola"
                }
              }
            }
          }
        }),
        signal: AbortSignal.timeout(50000)
      }
    );

    if (!response.ok) {
      return NextResponse.json(
        { error: "Voice unavailable", status: response.status },
        { status: response.status }
      );
    }

    const data = await response.json();
    const chunks: Buffer[] = [];

    for (const item of Array.isArray(data) ? data : [data]) {
      for (const part of item.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData?.data) {
          chunks.push(Buffer.from(part.inlineData.data, "base64"));
        }
      }
    }

    const pcm = Buffer.concat(chunks);

    if (!pcm.length) {
      throw new Error("No audio received");
    }

    const wav = Buffer.alloc(44);
    wav.write("RIFF", 0);
    wav.writeUInt32LE(36 + pcm.length, 4);
    wav.write("WAVEfmt ", 8);
    wav.writeUInt32LE(16, 16);
    wav.writeUInt16LE(1, 20);
    wav.writeUInt16LE(1, 22);
    wav.writeUInt32LE(24000, 24);
    wav.writeUInt32LE(48000, 28);
    wav.writeUInt16LE(2, 32);
    wav.writeUInt16LE(16, 34);
    wav.write("data", 36);
    wav.writeUInt32LE(pcm.length, 40);

    return new Response(
      new Uint8Array(Buffer.concat([wav, pcm])),
      {
        headers: {
          "Content-Type": "audio/wav",
          "Cache-Control": "no-store"
        }
      }
    );
  } catch {
    return NextResponse.json(
      { error: "Voice generation failed" },
      { status: 500 }
    );
  }
}
