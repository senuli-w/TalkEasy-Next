import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthToken } from '@/lib/auth';
import { dbConnect } from '@/lib/db';
import Unit from '@/models/Unit';

const createSchema = z.object({
  title: z.string().min(1).max(80),
  order: z.number().int().min(1),
});

export async function GET() {
  await dbConnect();
  const units = await Unit.find({}).sort({ order: 1 }).lean();
  return NextResponse.json({
    units: units.map((u) => ({ id: String(u._id), title: u.title, order: u.order })),
  });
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
  const unit = await Unit.create(parsed.data);
  return NextResponse.json({ unit: { id: String(unit._id) } });
}
