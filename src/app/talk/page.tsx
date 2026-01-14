import Link from 'next/link';
import { Calendar, ChevronRight, Mic } from 'lucide-react';
import { getUnitsWithLessons } from '@/lib/lessons';
import { buildPracticeSessions } from '@/lib/practiceSessions';

export const dynamic = 'force-dynamic';

export default async function TalkPage() {
  const units = await getUnitsWithLessons().catch(() => []);
  const lessons = units.flatMap((u) => u.lessons);
  const sessions = buildPracticeSessions(lessons);

  return (
    <div className="p-6 space-y-6 pb-32 bg-white dark:bg-zinc-950">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-zinc-900 dark:text-zinc-100 tracking-tight">Practice</h1>
          <p className="text-zinc-400 dark:text-zinc-500 font-bold text-sm">Last 5 practice days</p>
        </div>
        <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-2xl border border-purple-200 dark:border-purple-800/50 transition-colors">
          <Mic className="w-6 h-6 text-purple-600 dark:text-purple-400" />
        </div>
      </div>

      <div className="space-y-4">
        {sessions.map((session) => {
          const isToday = session.label === 'Today' && !!session.lessonId;
          const Inner = (
            <div
              className={`w-full flex items-center justify-between p-5 bg-white dark:bg-zinc-900 border-2 rounded-[24px] text-left transition-all shadow-sm ${
                isToday
                  ? 'border-rose-300 dark:border-rose-500 hover:border-rose-500'
                  : 'border-zinc-100 dark:border-zinc-800 text-zinc-400 dark:text-zinc-500'
              } ${isToday ? 'cursor-pointer active:scale-[0.98]' : 'cursor-default'}`}
            >
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-900/20">
                  <Calendar className="w-6 h-6 text-rose-500" />
                </div>
                <div className="flex flex-col">
                  <div className="flex items-baseline gap-2">
                    <p className="font-black text-zinc-800 dark:text-zinc-100 text-sm">{session.day}</p>
                    {session.label && (
                      <span className="text-rose-500 text-[11px] font-black tracking-widest uppercase">({session.label})</span>
                    )}
                  </div>
                  <p className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-[0.3em]">
                    {session.title}
                  </p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-500 mt-1">{session.subtitle}</p>
                </div>
              </div>
              {isToday && <ChevronRight className="w-5 h-5 text-zinc-300 dark:text-zinc-700" />}
            </div>
          );

          if (!isToday) return <div key={session.day}>{Inner}</div>;

          return (
            <Link key={session.day} href={`/talk/session/${session.lessonId}`}>
              {Inner}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
