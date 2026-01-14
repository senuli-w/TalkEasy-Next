import LessonPath from '@/components/LessonPath';
import { getUnitsWithLessons } from '@/lib/lessons';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const units = await getUnitsWithLessons().catch(() => []);

  if (units.length === 0) {
    return (
      <div className="p-6 space-y-4 pb-32 bg-white dark:bg-zinc-950">
        <h1 className="text-3xl font-black text-zinc-900 dark:text-zinc-100 tracking-tight">Learn</h1>
        <p className="text-zinc-400 dark:text-zinc-500 font-bold text-sm">
          No lessons yet. Seed demo content from the Profile tab.
        </p>
      </div>
    );
  }

  return <LessonPath units={units} />;
}
