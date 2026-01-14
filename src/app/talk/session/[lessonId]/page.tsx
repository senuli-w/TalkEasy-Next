import VoiceChat from '@/components/VoiceChat';
import { getLessonById } from '@/lib/lessons';

export const dynamic = 'force-dynamic';

export default async function SessionPage({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = await params;
  const lesson = await getLessonById(lessonId);

  if (!lesson) {
    return (
      <div className="p-6 space-y-3 pb-32 bg-white dark:bg-zinc-950">
        <h1 className="text-2xl font-black text-zinc-900 dark:text-zinc-100">Lesson not found</h1>
        <p className="text-sm font-bold text-zinc-400 dark:text-zinc-500">Seed demo lessons from Profile.</p>
      </div>
    );
  }

  return <VoiceChat lesson={{ id: lesson.id, title: lesson.title, topic: lesson.topic }} />;
}
