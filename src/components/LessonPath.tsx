'use client';

import Link from 'next/link';
import { Check } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { UnitDTO } from '@/lib/lessons';

type Me = {
  user: {
    completedLessonIds: string[];
  };
} | null;

function getEmojiForTopic(topic: string, fallbackIndex: number): string {
  const t = topic.toLowerCase();
  if (t.includes('greet') || t.includes('intro')) return '👋';
  if (t.includes('coffee') || t.includes('drink')) return '☕';
  if (t.includes('work') || t.includes('job')) return '💼';
  if (t.includes('travel')) return '✈️';
  if (t.includes('food') || t.includes('dining')) return '🍕';
  if (t.includes('hobby') || t.includes('music')) return '🎸';
  const fallback = ['📘', '🧩', '🗣️', '📝', '🎯', '⭐'];
  return fallback[fallbackIndex % fallback.length];
}

function getStatus(lessonId: string, orderedIds: string[], completedIds: Set<string>) {
  if (completedIds.has(lessonId)) return 'done' as const;
  const idx = orderedIds.indexOf(lessonId);
  const prevId = idx > 0 ? orderedIds[idx - 1] : null;
  if (idx === 0 || (prevId && completedIds.has(prevId))) return 'current' as const;
  return 'locked' as const;
}

function getColors(status: 'done' | 'current' | 'locked') {
  if (status === 'locked') return { color: 'bg-zinc-200 dark:bg-zinc-800', border: 'border-zinc-300 dark:border-zinc-700' };
  if (status === 'current') return { color: 'bg-rose-500', border: 'border-rose-600' };
  return { color: 'bg-emerald-500', border: 'border-emerald-600' };
}

export default function LessonPath({ units }: { units: UnitDTO[] }) {
  const [me, setMe] = useState<Me>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/auth/me', { cache: 'no-store' });
        if (!res.ok) {
          if (!cancelled) setMe(null);
          return;
        }
        const data = (await res.json()) as Me;
        if (!cancelled) setMe(data);
      } catch {
        if (!cancelled) setMe(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const allLessons = useMemo(() => units.flatMap((u) => u.lessons), [units]);
  const orderedIds = useMemo(() => allLessons.map((l) => l.id), [allLessons]);
  const completedIds = useMemo(
    () => new Set(me?.user?.completedLessonIds ?? []),
    [me]
  );

  return (
    <div className="flex flex-col items-center py-12 px-6 space-y-12 pb-32 relative bg-white dark:bg-zinc-950">
      {allLessons.map((lesson, i) => {
        const status = getStatus(lesson.id, orderedIds, completedIds);
        const { color, border } = getColors(status);
        const offset = i % 2 === 0 ? '' : i % 4 === 1 ? 'translate-x-12' : '-translate-x-12';
        const isLocked = status === 'locked';
        const icon = getEmojiForTopic(lesson.topic, i);

        const content = (
          <div className={`flex flex-col items-center ${offset} transition-transform`}>
            <div className="relative">
              <div
                className={`w-20 h-20 rounded-full flex items-center justify-center text-3xl depth-button border-b-4 ${
                  isLocked
                    ? 'bg-zinc-200 dark:bg-zinc-800 border-zinc-300 dark:border-zinc-700 text-zinc-400'
                    : `${color} ${border} text-white`
                }`}
              >
                {status === 'done' ? (
                  <Check className="w-10 h-10 text-white stroke-[4]" />
                ) : (
                  <span className={isLocked ? 'grayscale opacity-50' : ''}>{icon}</span>
                )}
              </div>
              {status === 'current' && (
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-rose-500 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg animate-bounce whitespace-nowrap border-2 border-white dark:border-zinc-950">
                  Current
                </div>
              )}
            </div>
            <span className="mt-4 font-black text-sm text-zinc-800 dark:text-zinc-200 tracking-tight">
              {lesson.title}
            </span>
          </div>
        );

        if (isLocked) return <div key={lesson.id}>{content}</div>;

        return (
          <Link key={lesson.id} href={`/talk/session/${lesson.id}`} className="block">
            {content}
          </Link>
        );
      })}
    </div>
  );
}
