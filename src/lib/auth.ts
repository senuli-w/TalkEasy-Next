import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { getEnv } from '@/lib/env';

const COOKIE_NAME = 'te_token';

export type AuthToken = {
  sub: string;
  email: string;
  role: 'user' | 'admin';
};

export function signAuthToken(payload: AuthToken) {
  const { JWT_SECRET } = getEnv();
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '30d' });
}

export async function setAuthCookie(token: string) {
  const store = await cookies();
  store.set({
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearAuthCookie() {
  const store = await cookies();
  store.set({
    name: COOKIE_NAME,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}

export async function getAuthToken(): Promise<AuthToken | null> {
  const { JWT_SECRET } = getEnv();
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (typeof decoded !== 'object' || decoded === null) return null;
    const { sub, email, role } = decoded as Partial<AuthToken>;
    if (!sub || !email || (role !== 'user' && role !== 'admin')) return null;
    return { sub, email, role };
  } catch {
    return null;
  }
}
