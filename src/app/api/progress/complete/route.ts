import { NextResponse } from 'next/server';
import { z } from 'zod';
import { dbConnect } from '@/lib/db';
import { getAuthToken } from '@/lib/auth';
import User from '@/models/User';
import Lesson from '@/models/Lesson';

const bodySchema = z.object({
  lessonId: z.string().min(1),
});

export async function POST(req: Request) {
  const token = await getAuthToken();
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const json = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  }

  await dbConnect();

  const lesson = await Lesson.findById(parsed.data.lessonId).lean();
  if (!lesson) return NextResponse.json({ error: 'Lesson not found' }, { status: 404 });

  const user = await User.findById(token.sub);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const lessonId = String(lesson._id);
  if (!user.completedLessonIds.includes(lessonId)) {
    user.completedLessonIds.push(lessonId);
    user.stars = (user.stars ?? 0) + 25;
    user.xp = (user.xp ?? 0) + 50;
    await user.save();
  }

  return NextResponse.json({ ok: true });
}
