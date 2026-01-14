'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { Award, BookOpen, LogOut, MessageCircle, Shield, Zap } from 'lucide-react';

type Me = {
  user: {
    name: string;
    email: string;
    role: 'user' | 'admin';
    streak: number;
    stars: number;
    xp: number;
  };
} | null;

type Unit = { id: string; title: string; order: number };

type UnitWithLessons = {
  id: string;
  title: string;
  order: number;
  lessons: { id: string; title: string; topic: string; order: number }[];
};

type ErrorResponse = { error?: string };

const STATS = {
  labels: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
  xp: [40, 55, 30, 70, 60, 35, 80],
  words: [20, 30, 25, 45, 40, 22, 50],
};

export default function ProfileClient() {
  const [me, setMe] = useState<Me>(null);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [adminUnits, setAdminUnits] = useState<Unit[]>([]);
  const [adminLessons, setAdminLessons] = useState<UnitWithLessons[]>([]);
  const [unitForm, setUnitForm] = useState({ title: '', order: 1 });
  const [lessonForm, setLessonForm] = useState({
    unitId: '',
    title: '',
    topic: '',
    description: '',
    order: 1,
    points: 'Hello / Hi\nMy name is…\nNice to meet you.',
  });

  const isAdmin = me?.user?.role === 'admin';

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/auth/me', { cache: 'no-store' });
        if (!res.ok) {
          if (!cancelled) setMe(null);
          return;
        }
        const data = (await res.json()) as Me;
        if (!cancelled) setMe(data);
      } catch {
        if (!cancelled) setMe(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function submitAuth() {
    setError(null);
    setLoading(true);

    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        mode === 'login'
          ? { email: form.email, password: form.password }
          : { name: form.name, email: form.email, password: form.password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = (await res.json().catch(() => ({}))) as Me | ErrorResponse;
      if (!res.ok) {
        setError((data as ErrorResponse).error ?? 'Something went wrong');
        return;
      }

      setMe(data as Me);
      setForm({ name: '', email: '', password: '' });
      setError(null);
    } catch {
      setError('Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => null);
    setMe(null);
  }

  async function seedDemo() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/seed', { method: 'POST' });
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as ErrorResponse;
        throw new Error(d.error ?? 'Seed failed');
      }
      // Refresh admin lists too
      await Promise.all([loadUnits(), loadLessons()]);
      alert('Seeded demo lessons. Go to Learn tab.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Seed failed');
    } finally {
      setLoading(false);
    }
  }

  async function loadUnits() {
    const res = await fetch('/api/units', { cache: 'no-store' });
    if (!res.ok) return;
    const data = (await res.json()) as { units: Unit[] };
    setAdminUnits(data.units);
    if (!lessonForm.unitId && data.units[0]) {
      setLessonForm((s) => ({ ...s, unitId: data.units[0].id }));
    }
  }

  async function loadLessons() {
    const res = await fetch('/api/lessons', { cache: 'no-store' });
    if (!res.ok) return;
    const data = (await res.json()) as { units: UnitWithLessons[] };
    setAdminLessons(data.units);
  }

  useEffect(() => {
    if (!isAdmin) return;
    void loadUnits();
    void loadLessons();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  async function createUnit() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/units', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(unitForm),
      });
      const data = (await res.json().catch(() => ({}))) as ErrorResponse;
      if (!res.ok) throw new Error(data.error ?? 'Failed');
      setUnitForm({ title: '', order: unitForm.order + 1 });
      await loadUnits();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed');
    } finally {
      setLoading(false);
    }
  }

  async function createLesson() {
    setError(null);
    setLoading(true);
    try {
      const points = lessonForm.points
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        unitId: lessonForm.unitId,
        title: lessonForm.title,
        topic: lessonForm.topic,
        description: lessonForm.description,
        order: Number(lessonForm.order),
        points,
      };

      const res = await fetch('/api/lessons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as ErrorResponse;
      if (!res.ok) throw new Error(data.error ?? 'Failed');

      setLessonForm((s) => ({ ...s, title: '', topic: '', description: '', order: s.order + 1 }));
      await loadLessons();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed');
    } finally {
      setLoading(false);
    }
  }

  async function deleteLesson(lessonId: string) {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/lessons/${lessonId}`, { method: 'DELETE' });
      const data = (await res.json().catch(() => ({}))) as ErrorResponse;
      if (!res.ok) throw new Error(data.error ?? 'Failed');
      await loadLessons();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed');
    } finally {
      setLoading(false);
    }
  }

  const iconMap = useMemo(
    () => ({
      Zap,
      BookOpen,
      MessageCircle,
      Award,
    }),
    []
  );

  if (!me) {
    return (
      <div className="p-6 space-y-6 pb-32 bg-white dark:bg-zinc-950">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-black text-zinc-900 dark:text-zinc-100 tracking-tight">Profile</h1>
          <button
            onClick={seedDemo}
            className="text-[10px] font-black uppercase tracking-widest text-rose-500 bg-rose-50 dark:bg-rose-900/30 px-4 py-2 rounded-full border border-rose-100 dark:border-rose-800"
            disabled={loading}
          >
            Seed demo lessons
          </button>
        </div>

        <div className="bg-zinc-50 dark:bg-zinc-900 p-5 rounded-[32px] border border-zinc-100 dark:border-zinc-800 shadow-sm">
          <div className="flex gap-2 mb-5">
            <button
              onClick={() => setMode('login')}
              className={`flex-1 py-2 rounded-2xl font-black text-xs tracking-widest uppercase ${
                mode === 'login'
                  ? 'bg-rose-500 text-white'
                  : 'bg-white dark:bg-zinc-950 text-zinc-400 border border-zinc-100 dark:border-zinc-800'
              }`}
            >
              Login
            </button>
            <button
              onClick={() => setMode('register')}
              className={`flex-1 py-2 rounded-2xl font-black text-xs tracking-widest uppercase ${
                mode === 'register'
                  ? 'bg-rose-500 text-white'
                  : 'bg-white dark:bg-zinc-950 text-zinc-400 border border-zinc-100 dark:border-zinc-800'
              }`}
            >
              Register
            </button>
          </div>

          {mode === 'register' && (
            <input
              value={form.name}
              onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
              placeholder="Name"
              className="w-full h-12 rounded-2xl px-4 bg-white dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold outline-none mb-3"
            />
          )}

          <input
            value={form.email}
            onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))}
            placeholder="Email"
            className="w-full h-12 rounded-2xl px-4 bg-white dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold outline-none mb-3"
          />

          <input
            value={form.password}
            type="password"
            onChange={(e) => setForm((s) => ({ ...s, password: e.target.value }))}
            placeholder="Password"
            className="w-full h-12 rounded-2xl px-4 bg-white dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold outline-none"
          />

          {error && <p className="mt-3 text-sm font-bold text-rose-500">{error}</p>}

          <button
            onClick={submitAuth}
            disabled={loading}
            className="mt-5 w-full h-12 rounded-2xl bg-rose-500 text-white font-black tracking-widest uppercase text-xs border-b-4 border-rose-600 active:scale-[0.98] disabled:opacity-60"
          >
            {loading ? 'Please wait…' : mode === 'login' ? 'Login' : 'Create account'}
          </button>

          <p className="mt-4 text-xs font-bold text-zinc-400 dark:text-zinc-500">
            Demo mode: Seed lessons first, then start learning.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-10 pb-24 bg-white dark:bg-zinc-950">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-black text-zinc-900 dark:text-zinc-100 tracking-tight">Profile</h1>
        <button
          onClick={logout}
          className="p-2.5 bg-zinc-50 dark:bg-zinc-900 rounded-2xl text-zinc-400 active:bg-zinc-100 dark:active:bg-zinc-800 transition-colors"
          aria-label="Logout"
          title="Logout"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>

      <div className="flex flex-col items-center pt-2">
        <div className="relative">
          <div className="w-32 h-32 rounded-[48px] bg-rose-500 p-1 shadow-2xl">
            <div className="w-full h-full rounded-[44px] bg-white dark:bg-zinc-900 overflow-hidden border-4 border-white dark:border-zinc-900">
              <Image
                src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(me.user.name)}`}
                width={256}
                height={256}
                className="w-full h-full object-cover"
                alt="Avatar"
              />
            </div>
          </div>
          <div className="absolute -bottom-2 -right-2 bg-amber-400 p-2.5 rounded-2xl border-4 border-white dark:border-zinc-950 shadow-lg">
            <Award className="w-6 h-6 text-white fill-white" />
          </div>
        </div>
        <h2 className="mt-6 text-2xl font-black text-zinc-900 dark:text-zinc-100 tracking-tight">
          {me.user.name}
        </h2>
        <span className="mt-3 text-[10px] font-black uppercase tracking-[0.15em] text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/30 px-5 py-2 rounded-full border border-purple-100 dark:border-purple-800">
          {me.user.role === 'admin' ? 'Admin' : 'Learner'} • {me.user.email}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <div className="bg-zinc-50 dark:bg-zinc-900 p-5 rounded-[32px] border border-zinc-100 dark:border-zinc-800 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-black text-rose-500 text-[10px] uppercase tracking-widest">XP Streak</h3>
            <span className="text-xs font-black text-zinc-400 dark:text-zinc-500">Streak: {me.user.streak}</span>
          </div>
          <div className="flex items-end justify-between h-20 gap-2 px-1">
            {STATS.xp.map((v, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full bg-rose-500 rounded-t-lg rounded-b-sm shadow-[0_2px_0_rgba(0,0,0,0.1)]" style={{ height: `${v}%` }} />
                <span className="text-[10px] font-black text-zinc-400 dark:text-zinc-600">{STATS.labels[i]}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-zinc-50 dark:bg-zinc-900 p-5 rounded-[32px] border border-zinc-100 dark:border-zinc-800 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-black text-purple-500 text-[10px] uppercase tracking-widest">Progress</h3>
            <span className="text-xs font-black text-zinc-400 dark:text-zinc-500">XP: {me.user.xp}</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: 'Zap', label: 'XP', value: me.user.xp, color: 'text-amber-500' },
              { icon: 'BookOpen', label: 'Lessons', value: me.user.stars / 25, color: 'text-rose-500' },
              { icon: 'MessageCircle', label: 'Chats', value: 0, color: 'text-purple-500' },
              { icon: 'Award', label: 'Stars', value: me.user.stars, color: 'text-emerald-500' },
            ].map((c) => {
              const Icon = iconMap[c.icon as keyof typeof iconMap];
              return (
                <div key={c.label} className="p-4 bg-white dark:bg-zinc-950 rounded-[24px] border border-zinc-100 dark:border-zinc-800">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">{c.label}</span>
                    {Icon && <Icon className={`w-5 h-5 ${c.color}`} />}
                  </div>
                  <p className="mt-3 text-2xl font-black text-zinc-900 dark:text-zinc-100">{Math.floor(Number(c.value) || 0)}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {isAdmin && (
        <div className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h3 className="font-black text-xl text-zinc-900 dark:text-zinc-100 tracking-tight">Admin</h3>
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-zinc-400">
              <Shield className="w-4 h-4" />
              CRUD
            </div>
          </div>

          {error && <p className="text-sm font-bold text-rose-500 px-2">{error}</p>}

          <div className="bg-zinc-50 dark:bg-zinc-900 p-5 rounded-[32px] border border-zinc-100 dark:border-zinc-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <p className="font-black text-zinc-900 dark:text-zinc-100">Seed demo lessons</p>
              <button
                onClick={seedDemo}
                disabled={loading}
                className="h-10 px-4 rounded-2xl bg-rose-500 text-white font-black tracking-widest uppercase text-xs border-b-4 border-rose-600 active:scale-[0.98] disabled:opacity-60"
              >
                Seed
              </button>
            </div>

            <div className="h-px bg-zinc-200 dark:bg-zinc-800" />

            <p className="font-black text-zinc-900 dark:text-zinc-100">Create unit</p>
            <div className="grid grid-cols-2 gap-3">
              <input
                value={unitForm.title}
                onChange={(e) => setUnitForm((s) => ({ ...s, title: e.target.value }))}
                placeholder="Unit title"
                className="col-span-2 h-12 rounded-2xl px-4 bg-white dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold outline-none"
              />
              <input
                value={unitForm.order}
                onChange={(e) => setUnitForm((s) => ({ ...s, order: Number(e.target.value) || 1 }))}
                placeholder="Order"
                className="h-12 rounded-2xl px-4 bg-white dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold outline-none"
              />
              <button
                onClick={createUnit}
                disabled={loading}
                className="h-12 rounded-2xl bg-purple-500 text-white font-black tracking-widest uppercase text-xs border-b-4 border-purple-600 active:scale-[0.98] disabled:opacity-60"
              >
                Add
              </button>
            </div>

            <div className="h-px bg-zinc-200 dark:bg-zinc-800" />

            <p className="font-black text-zinc-900 dark:text-zinc-100">Create lesson</p>
            <select
              value={lessonForm.unitId}
              onChange={(e) => setLessonForm((s) => ({ ...s, unitId: e.target.value }))}
              className="w-full h-12 rounded-2xl px-4 bg-white dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold outline-none"
            >
              {adminUnits.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.title}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-3">
              <input
                value={lessonForm.title}
                onChange={(e) => setLessonForm((s) => ({ ...s, title: e.target.value }))}
                placeholder="Lesson title"
                className="col-span-2 h-12 rounded-2xl px-4 bg-white dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold outline-none"
              />
              <input
                value={lessonForm.topic}
                onChange={(e) => setLessonForm((s) => ({ ...s, topic: e.target.value }))}
                placeholder="Topic"
                className="h-12 rounded-2xl px-4 bg-white dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold outline-none"
              />
              <input
                value={lessonForm.order}
                onChange={(e) => setLessonForm((s) => ({ ...s, order: Number(e.target.value) || 1 }))}
                placeholder="Order"
                className="h-12 rounded-2xl px-4 bg-white dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold outline-none"
              />
              <textarea
                value={lessonForm.description}
                onChange={(e) => setLessonForm((s) => ({ ...s, description: e.target.value }))}
                placeholder="Description"
                className="col-span-2 min-h-[80px] rounded-2xl p-4 bg-white dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold outline-none"
              />
              <textarea
                value={lessonForm.points}
                onChange={(e) => setLessonForm((s) => ({ ...s, points: e.target.value }))}
                placeholder="Points (one per line)"
                className="col-span-2 min-h-[90px] rounded-2xl p-4 bg-white dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold outline-none"
              />
              <button
                onClick={createLesson}
                disabled={loading}
                className="col-span-2 h-12 rounded-2xl bg-rose-500 text-white font-black tracking-widest uppercase text-xs border-b-4 border-rose-600 active:scale-[0.98] disabled:opacity-60"
              >
                Add lesson
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {adminLessons.map((u) => (
              <div key={u.id} className="bg-white dark:bg-zinc-900 border-2 border-zinc-50 dark:border-zinc-800 rounded-[28px] shadow-sm p-4">
                <p className="font-black text-zinc-900 dark:text-zinc-100">{u.title}</p>
                <div className="mt-3 space-y-2">
                  {u.lessons.map((l) => (
                    <div key={l.id} className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800">
                      <div className="min-w-0">
                        <p className="font-black text-sm text-zinc-800 dark:text-zinc-100 truncate">{l.title}</p>
                        <p className="text-[11px] font-bold text-zinc-400 truncate">{l.topic}</p>
                      </div>
                      <button
                        onClick={() => deleteLesson(l.id)}
                        disabled={loading}
                        className="h-9 px-3 rounded-2xl bg-zinc-900 text-white dark:bg-zinc-800 font-black tracking-widest uppercase text-[10px] active:scale-[0.98] disabled:opacity-60"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
