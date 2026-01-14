import { NextResponse } from 'next/server';
import { dbConnect } from '@/lib/db';
import Unit from '@/models/Unit';
import Lesson from '@/models/Lesson';
import { seedUnits } from '@/lib/seedData';
import { getEnv } from '@/lib/env';

export async function POST(req: Request) {
  const url = new URL(req.url);
  const secret = url.searchParams.get('secret') ?? undefined;

  const { SEED_SECRET } = getEnv();
  if (process.env.NODE_ENV === 'production') {
    if (!SEED_SECRET || secret !== SEED_SECRET) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
  } else {
    // In dev, allow without a secret.
    if (SEED_SECRET && secret !== SEED_SECRET) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
  }

  await dbConnect();

  await Lesson.deleteMany({});
  await Unit.deleteMany({});

  for (const u of seedUnits) {
    const unit = await Unit.create({ title: u.title, order: u.order });
    for (const lesson of u.lessons) {
      await Lesson.create({
        unitId: unit._id,
        title: lesson.title,
        topic: lesson.topic,
        description: lesson.description,
        points: Array.from(lesson.points),
        order: lesson.order,
      });
    }
  }

  return NextResponse.json({ ok: true });
}
