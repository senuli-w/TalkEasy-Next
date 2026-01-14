'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Mic, MessageSquareText, X } from 'lucide-react';

type Lesson = {
  id: string;
  title: string;
  topic: string;
};

type Role = 'user' | 'assistant';

type ChatMessage = {
  id: string;
  role: Role;
  content: string;
};

type OpenRouterMessage = {
  role: 'system' | 'user' | 'assistant';
  content: string;
};

type SpeechRecognitionResultLike = {
  transcript: string;
};

type SpeechRecognitionEventLike = {
  results: Array<Array<SpeechRecognitionResultLike>>;
};

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

const LIA_SYSTEM_PROMPT =
  "You are Lia, a warm, friendly English conversation partner. Speak like a close female friend. Use short to medium sentences. No emojis. Always respond to what the user said and ask one simple question at the end.";

function uid() {
  return `${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function getSpeechRecognition() {
  const w = window as unknown as { SpeechRecognition?: SpeechRecognitionCtor; webkitSpeechRecognition?: SpeechRecognitionCtor };
  return w.SpeechRecognition || w.webkitSpeechRecognition;
}

export default function VoiceChat({ lesson }: { lesson: Lesson }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [textMode, setTextMode] = useState(false);
  const [text, setText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [status, setStatus] = useState<'online' | 'thinking' | 'offline'>('online');

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    const greeting = `Hi, I'm Lia. Today we can talk about: ${lesson.topic}. What would you like to say first?`;
    setMessages([{ id: uid(), role: 'assistant', content: greeting }]);
    speak(greeting);
  }, [lesson.topic]);

  const openRouterMessages = useMemo(() => {
    const base: OpenRouterMessage[] = [{ role: 'system', content: LIA_SYSTEM_PROMPT }];
    const mapped: OpenRouterMessage[] = messages.map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: m.content,
    }));
    return base.concat(mapped);
  }, [messages]);

  function speak(content: string) {
    try {
      window.speechSynthesis?.cancel();
      const u = new SpeechSynthesisUtterance(content);
      u.rate = 1;
      u.pitch = 1;
      window.speechSynthesis?.speak(u);
    } catch {
      // ignore
    }
  }

  async function sendUserMessage(content: string) {
    const trimmed = content.trim();
    if (!trimmed) return;

    setMessages((m) => m.concat({ id: uid(), role: 'user', content: trimmed }));
    setText('');

    setStatus('thinking');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: openRouterMessages.concat({ role: 'user', content: trimmed }) }),
      });

      if (!res.ok) throw new Error('chat failed');
      const data = (await res.json()) as { message?: string };
      const reply = data.message?.trim();
      if (!reply) throw new Error('empty reply');

      setMessages((m) => m.concat({ id: uid(), role: 'assistant', content: reply }));
      setStatus('online');
      speak(reply);
    } catch {
      setStatus('offline');
      setMessages((m) =>
        m.concat({
          id: uid(),
          role: 'assistant',
          content: "I'm having trouble connecting right now. Please try again in a moment.",
        })
      );
    }
  }

  function startRecording() {
    const Rec = getSpeechRecognition();
    if (!Rec) {
      setTextMode(true);
      return;
    }

    try {
      if (!recognitionRef.current) {
        const r = new Rec();
        r.lang = 'en-US';
        r.interimResults = false;
        r.maxAlternatives = 1;
        r.onresult = (event) => {
          const transcript = event.results?.[0]?.[0]?.transcript;
          if (typeof transcript === 'string' && transcript.trim()) sendUserMessage(transcript);
        };
        r.onend = () => {
          setIsRecording(false);
        };
        r.onerror = () => {
          setIsRecording(false);
          setTextMode(true);
        };
        recognitionRef.current = r;
      }

      setIsRecording(true);
      recognitionRef.current.start();
    } catch {
      setIsRecording(false);
      setTextMode(true);
    }
  }

  function stopRecording() {
    try {
      recognitionRef.current?.stop?.();
    } catch {
      // ignore
    } finally {
      setIsRecording(false);
    }
  }

  return (
    <div className="h-full flex flex-col bg-white dark:bg-zinc-950">
      <header className="flex items-center px-4 py-3 border-b border-zinc-100 dark:border-zinc-800">
        <Link href="/talk" className="p-2 rounded-xl text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-900">
          <ChevronLeft className="w-6 h-6" />
        </Link>

        <div className="flex-1 text-center">
          <p className="font-black text-zinc-900 dark:text-zinc-100">Live Practice</p>
          <p className="text-xs font-black tracking-widest uppercase text-zinc-400">{lesson.title}</p>
          <div className="flex items-center justify-center gap-2 mt-1">
            <span
              className={`w-2 h-2 rounded-full ${
                status === 'online'
                  ? 'bg-emerald-500'
                  : status === 'thinking'
                    ? 'bg-amber-500'
                    : 'bg-zinc-400'
              }`}
            />
            <span className="text-[11px] font-black uppercase tracking-widest text-zinc-400">
              {status === 'online' ? 'Lia is online' : status === 'thinking' ? 'Thinking…' : 'Offline'}
            </span>
          </div>
        </div>

        <button
          onClick={() => {
            window.speechSynthesis?.cancel();
          }}
          className="p-2 rounded-xl text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-900"
          aria-label="Stop audio"
          title="Stop audio"
        >
          <X className="w-6 h-6" />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-6 space-y-6 pb-24 no-scrollbar">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[78%] rounded-[24px] px-5 py-4 shadow-sm border ${
                m.role === 'user'
                  ? 'bg-rose-500 text-white border-rose-600'
                  : 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 border-zinc-100 dark:border-zinc-800'
              }`}
            >
              <p className="text-base font-semibold leading-6 whitespace-pre-wrap">{m.content}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-zinc-100 dark:border-zinc-800 p-4 pb-safe">
        {textMode && (
          <div className="flex items-center gap-3 mb-4">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type your message…"
              className="flex-1 h-12 rounded-2xl px-4 bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold outline-none"
              onKeyDown={(e) => {
                if (e.key === 'Enter') sendUserMessage(text);
              }}
            />
            <button
              onClick={() => sendUserMessage(text)}
              className="h-12 px-5 rounded-2xl bg-rose-500 text-white font-black tracking-widest uppercase text-xs border-b-4 border-rose-600 active:scale-[0.98]"
            >
              Send
            </button>
          </div>
        )}

        <div className="flex items-center justify-between">
          <button
            onClick={() => setTextMode((v) => !v)}
            className="flex items-center gap-2 text-zinc-400 font-black uppercase tracking-widest text-[10px]"
          >
            <MessageSquareText className="w-5 h-5" />
            Text
          </button>

          <button
            onClick={() => (isRecording ? stopRecording() : startRecording())}
            className={`w-20 h-20 rounded-full flex items-center justify-center text-white border-b-4 shadow-lg active:scale-[0.98] transition-transform ${
              isRecording ? 'bg-purple-500 border-purple-600' : 'bg-rose-500 border-rose-600'
            }`}
            aria-label={isRecording ? 'Stop recording' : 'Start recording'}
          >
            <Mic className="w-10 h-10" />
          </button>

          <div className="w-[72px]" />
        </div>

        <p className="mt-4 text-center text-[11px] font-black uppercase tracking-widest text-zinc-300 dark:text-zinc-600">
          Tap the mic to speak.
        </p>
      </div>
    </div>
  );
}
