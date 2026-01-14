import { NextResponse } from 'next/server';
import { dbConnect } from '@/lib/db';
import { getAuthToken } from '@/lib/auth';
import User from '@/models/User';

export async function GET() {
  const token = await getAuthToken();
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await dbConnect();

  const user = await User.findById(token.sub).lean();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  return NextResponse.json({
    user: {
      name: user.name,
      email: user.email,
      streak: user.streak ?? 0,
      stars: user.stars ?? 0,
      xp: user.xp ?? 0,
      role: user.role ?? 'user',
      completedLessonIds: Array.isArray(user.completedLessonIds) ? user.completedLessonIds : [],
    },
  });
}
