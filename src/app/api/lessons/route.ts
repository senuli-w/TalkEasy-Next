import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthToken } from '@/lib/auth';
import { dbConnect } from '@/lib/db';
import Lesson from '@/models/Lesson';
import Unit from '@/models/Unit';
import { getUnitsWithLessons } from '@/lib/lessons';

const createSchema = z.object({
  unitId: z.string().min(1),
  title: z.string().min(1).max(80),
  topic: z.string().min(1).max(80),
  description: z.string().min(1).max(240),
  points: z.array(z.string().min(1).max(120)).default([]),
  order: z.number().int().min(1),
});

export async function GET() {
  const units = await getUnitsWithLessons();
  return NextResponse.json({ units });
}

export async function POST(req: Request) {
  const token = await getAuthToken();
  if (!token || token.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const json = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  }

  await dbConnect();

  const unit = await Unit.findById(parsed.data.unitId).lean();
  if (!unit) return NextResponse.json({ error: 'Unit not found' }, { status: 404 });

  const lesson = await Lesson.create(parsed.data);
  return NextResponse.json({
    lesson: {
      id: String(lesson._id),
    },
  });
}
