import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthToken } from '@/lib/auth';
import { dbConnect } from '@/lib/db';
import Lesson from '@/models/Lesson';
import { getLessonById } from '@/lib/lessons';

const updateSchema = z.object({
  title: z.string().min(1).max(80).optional(),
  topic: z.string().min(1).max(80).optional(),
  description: z.string().min(1).max(240).optional(),
  points: z.array(z.string().min(1).max(120)).optional(),
  order: z.number().int().min(1).optional(),
});

export async function GET(_: Request, { params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = await params;
  const lesson = await getLessonById(lessonId);
  if (!lesson) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ lesson });
}

export async function PUT(req: Request, { params }: { params: Promise<{ lessonId: string }> }) {
  const token = await getAuthToken();
  if (!token || token.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { lessonId } = await params;
  const json = await req.json().catch(() => null);
  const parsed = updateSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  }

  await dbConnect();

  const updated = await Lesson.findByIdAndUpdate(lessonId, parsed.data, { new: true }).lean();
  if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  return NextResponse.json({ ok: true });
}

export async function DELETE(_: Request, { params }: { params: Promise<{ lessonId: string }> }) {
  const token = await getAuthToken();
  if (!token || token.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { lessonId } = await params;
  await dbConnect();

  const deleted = await Lesson.findByIdAndDelete(lessonId).lean();
  if (!deleted) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  return NextResponse.json({ ok: true });
}
