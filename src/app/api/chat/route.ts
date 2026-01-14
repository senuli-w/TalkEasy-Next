import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getEnv } from '@/lib/env';

const bodySchema = z.object({
  messages: z.array(
    z.object({
      role: z.enum(['system', 'user', 'assistant']),
      content: z.string().min(1),
    })
  ),
  max_tokens: z.number().int().min(1).max(800).optional(),
});

const MODEL = 'meta-llama/llama-3.2-3b-instruct:free';

type OpenRouterResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
};

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  }

  const { OPENROUTER_API_KEY } = getEnv();
  if (!OPENROUTER_API_KEY) {
    return NextResponse.json({
      message: "I'm offline right now (missing API key). Tell me one thing about your day?",
    });
  }

  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      messages: parsed.data.messages,
      max_tokens: parsed.data.max_tokens ?? 220,
    }),
  });

  if (!res.ok) {
    let err: unknown = null;
    try {
      err = await res.json();
    } catch {
      err = await res.text();
    }

    return NextResponse.json(
      { error: 'Upstream error', details: err },
      { status: 502 }
    );
  }

  const data = (await res.json().catch(() => ({}))) as OpenRouterResponse;
  const message = data.choices?.[0]?.message?.content;

  if (typeof message !== 'string' || !message.trim()) {
    return NextResponse.json({ error: 'Invalid response' }, { status: 502 });
  }

  return NextResponse.json({ message });
}
