// app/api/gemini/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { GoogleGenerativeAI } from '@google/generative-ai';

const bodySchema = z.object({
  prompt: z.string().min(1),
  sample: z.object({ id: z.string(), title: z.string(), createdAt: z.string() }),
});

const OutputSchema = z.object({
  ok: z.boolean(),
  echoTitle: z.string(),
  wordCount: z.number().int().nonnegative(),
});

export async function POST(req: NextRequest) {
  // Require shared secret in production
  if (process.env.NODE_ENV === 'production') {
    const clientSecret = req.headers.get('x-wetpaws-secret') || '';
    const serverSecret = process.env.WETPAWS_SMOKE_SECRET || '';
    if (!serverSecret || clientSecret !== serverSecret) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  try {
    const { prompt, sample } = bodySchema.parse(await req.json());

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: 'Missing GEMINI_API_KEY' }, { status: 500 });

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });

    const system = `You are a JSON-only function. Never use prose.` +
      ` Return exactly one JSON object of type { ok: boolean; echoTitle: string; wordCount: number }.` +
      ` If you cannot comply, still return JSON with ok=false.`;

    const user = `Given a Firestore sample doc, reply with JSON: { ok, echoTitle, wordCount }.` +
      ` Sample JSON: ${JSON.stringify(sample)} Prompt: ${prompt}`;

    const result = await model.generateContent({
      contents: [
        { role: 'user', parts: [{ text: system }] },
        { role: 'user', parts: [{ text: user }] },
      ],
      generationConfig: { responseMimeType: 'application/json' },
    });

    const text = result.response.text();

    let parsed: unknown;
    try { parsed = JSON.parse(text); } catch {
      return NextResponse.json({ error: 'Non-JSON from model', raw: text }, { status: 502 });
    }

    const validated = OutputSchema.safeParse(parsed);
    if (!validated.success) {
      return NextResponse.json({ error: 'Schema mismatch', raw: parsed, issues: validated.error.issues }, { status: 502 });
    }

    return NextResponse.json(validated.data);
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? 'Unknown error' }, { status: 400 });
  }
}
