import type { LessonDTO } from '@/lib/lessons';

export type PracticeSession = {
  day: string;
  label: string | null;
  title: string;
  subtitle: string;
  lessonId: string;
};

export function buildPracticeSessions(lessons: LessonDTO[]): PracticeSession[] {
  const pick = (i: number) => lessons[i % Math.max(lessons.length, 1)];
  const l0 = lessons.length ? pick(0) : null;

  const base = [
    { day: 'Mon', label: null },
    { day: 'Tue', label: null },
    { day: 'Wed', label: null },
    { day: 'Thu', label: null },
    { day: 'Today', label: 'Today' },
  ];

  return base.map((b, i) => {
    const lesson = lessons.length ? pick(i) : l0;
    return {
      day: b.day,
      label: b.label,
      title: lesson ? lesson.title : 'No lesson selected',
      subtitle: lesson ? lesson.topic : 'Seed lessons first',
      lessonId: lesson ? lesson.id : '',
    };
  });
}
