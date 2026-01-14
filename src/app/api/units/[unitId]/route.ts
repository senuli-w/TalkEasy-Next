import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthToken } from '@/lib/auth';
import { dbConnect } from '@/lib/db';
import Unit from '@/models/Unit';
import Lesson from '@/models/Lesson';

const updateSchema = z.object({
  title: z.string().min(1).max(80).optional(),
  order: z.number().int().min(1).optional(),
});

export async function PUT(req: Request, { params }: { params: Promise<{ unitId: string }> }) {
  const token = await getAuthToken();
  if (!token || token.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { unitId } = await params;
  const json = await req.json().catch(() => null);
  const parsed = updateSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  }

  await dbConnect();

  const updated = await Unit.findByIdAndUpdate(unitId, parsed.data, { new: true }).lean();
  if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_: Request, { params }: { params: Promise<{ unitId: string }> }) {
  const token = await getAuthToken();
  if (!token || token.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { unitId } = await params;
  await dbConnect();

  await Lesson.deleteMany({ unitId });
  const deleted = await Unit.findByIdAndDelete(unitId).lean();
  if (!deleted) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  return NextResponse.json({ ok: true });
}
