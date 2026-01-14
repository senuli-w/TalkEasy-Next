'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import {
  BookOpen,
  Download,
  Flame,
  Mic,
  Moon,
  Star,
  Sun,
  User,
  Zap,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { usePWAInstall } from '@/hooks/usePWAInstall';

type Tab = 'learn' | 'talk' | 'profile';

type Me = {
  user: {
    name: string;
    email: string;
    streak: number;
    stars: number;
    xp: number;
    role: 'user' | 'admin';
  };
} | null;

function tabFromPath(pathname: string): Tab {
  if (pathname.startsWith('/talk')) return 'talk';
  if (pathname.startsWith('/profile')) return 'profile';
  return 'learn';
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const activeTab = tabFromPath(pathname);

  const { installed, canPrompt, install, platform } = usePWAInstall();
  const { theme, setTheme } = useTheme();

  const [me, setMe] = useState<Me>(null);
  const stats = useMemo(() => {
    const user = me?.user;
    return {
      streak: user?.streak ?? 0,
      stars: user?.stars ?? 0,
      xp: user?.xp ?? 0,
    };
  }, [me]);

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
  }, [pathname]);

  const isDarkMode = theme === 'dark';
  const showInstall = !installed && (canPrompt || platform === 'ios');

  return (
    <div className="h-full flex flex-col bg-white dark:bg-zinc-950 transition-colors duration-200">
      <header className="flex items-center justify-between px-6 py-4 bg-white dark:bg-zinc-950 border-b border-zinc-100 dark:border-zinc-800 shrink-0">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <Flame className="w-5 h-5 text-rose-500 fill-rose-500" />
            <span className="font-black text-rose-500 text-base">{stats.streak}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Star className="w-5 h-5 text-purple-500 fill-purple-500" />
            <span className="font-black text-purple-500 text-base">{stats.stars}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Zap className="w-5 h-5 text-amber-500 fill-amber-500" />
            <span className="font-black text-amber-500 text-base">{stats.xp}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {showInstall && (
            <button
              onClick={install}
              className="p-2.5 bg-zinc-50 dark:bg-zinc-900 rounded-2xl text-zinc-400 active:bg-zinc-100 dark:active:bg-zinc-800 transition-colors"
              aria-label="Install app"
              title="Install"
            >
              <Download className="w-5 h-5" />
            </button>
          )}

          <button
            onClick={() => setTheme(isDarkMode ? 'light' : 'dark')}
            className="p-2.5 bg-zinc-50 dark:bg-zinc-900 rounded-2xl text-zinc-400 active:bg-zinc-100 dark:active:bg-zinc-800 transition-colors"
            aria-label="Toggle theme"
          >
            {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto no-scrollbar bg-white dark:bg-zinc-950">
        {children}
      </main>

      <nav className="flex items-center justify-around py-3 px-6 bg-white dark:bg-zinc-950 border-t border-zinc-100 dark:border-zinc-800 shrink-0 pb-safe">
        <Link
          href="/"
          className={`flex flex-col items-center gap-1 p-2 transition-all ${
            activeTab === 'learn' ? 'text-rose-500' : 'text-zinc-300 dark:text-zinc-600'
          }`}
        >
          <BookOpen className={`w-7 h-7 ${activeTab === 'learn' ? 'scale-110' : ''} transition-transform`} />
          <span className="text-[10px] font-black uppercase tracking-widest">Learn</span>
        </Link>
        <Link
          href="/talk"
          className={`flex flex-col items-center gap-1 p-2 transition-all ${
            activeTab === 'talk' ? 'text-purple-500' : 'text-zinc-300 dark:text-zinc-600'
          }`}
        >
          <Mic className={`w-7 h-7 ${activeTab === 'talk' ? 'scale-110' : ''} transition-transform`} />
          <span className="text-[10px] font-black uppercase tracking-widest">Talk</span>
        </Link>
        <Link
          href="/profile"
          className={`flex flex-col items-center gap-1 p-2 transition-all ${
            activeTab === 'profile' ? 'text-rose-500' : 'text-zinc-300 dark:text-zinc-600'
          }`}
        >
          <User className={`w-7 h-7 ${activeTab === 'profile' ? 'scale-110' : ''} transition-transform`} />
          <span className="text-[10px] font-black uppercase tracking-widest">Profile</span>
        </Link>
      </nav>
    </div>
  );
}
