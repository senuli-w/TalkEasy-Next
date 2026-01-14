import { NextResponse } from 'next/server';
import { z } from 'zod';
import { dbConnect } from '@/lib/db';
import User from '@/models/User';
import { hashPassword } from '@/lib/password';
import { setAuthCookie, signAuthToken } from '@/lib/auth';

const bodySchema = z.object({
  name: z.string().min(1).max(80),
  email: z.string().email(),
  password: z.string().min(6).max(200),
});

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  }

  const { name, email, password } = parsed.data;

  await dbConnect();

  const existing = await User.findOne({ email }).lean();
  if (existing) {
    return NextResponse.json({ error: 'Email already in use' }, { status: 409 });
  }

  const isFirstUser = (await User.countDocuments({})) === 0;

  const passwordHash = await hashPassword(password);

  const user = await User.create({
    name,
    email,
    passwordHash,
    role: isFirstUser ? 'admin' : 'user',
    streak: 0,
    stars: 0,
    xp: 0,
    completedLessonIds: [],
    lastActiveDate: null,
  });

  const token = signAuthToken({ sub: String(user._id), email: user.email, role: user.role });
  await setAuthCookie(token);

  return NextResponse.json({
    user: {
      name: user.name,
      email: user.email,
      streak: user.streak,
      stars: user.stars,
      xp: user.xp,
      role: user.role,
      completedLessonIds: Array.isArray(user.completedLessonIds) ? user.completedLessonIds : [],
    },
  });
}
