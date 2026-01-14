import { NextResponse } from 'next/server';
import { z } from 'zod';
import { dbConnect } from '@/lib/db';
import User from '@/models/User';
import { verifyPassword } from '@/lib/password';
import { setAuthCookie, signAuthToken } from '@/lib/auth';

const bodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(1).max(200),
});

function dayKey(d: Date) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function yesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return dayKey(d);
}

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  }

  const { email, password } = parsed.data;

  await dbConnect();

  const user = await User.findOne({ email });
  if (!user) {
    return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
  }

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) {
    return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
  }

  const today = dayKey(new Date());
  const yesterday = yesterdayKey();

  if (user.lastActiveDate !== today) {
    if (user.lastActiveDate === yesterday) user.streak = (user.streak ?? 0) + 1;
    else user.streak = 1;
    user.lastActiveDate = today;
  }

  await user.save();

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
