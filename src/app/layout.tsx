import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Providers from '@/components/Providers';
import AppShell from '@/components/AppShell';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'TalkEasy',
  description: 'English learning tutor',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: '/icons/icon-192.png',
    apple: '/icons/icon-192.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#f43f5e',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      </head>
      <body className={`${inter.variable} font-sans antialiased bg-zinc-900`}>
        <Providers>
          <div className="min-h-dvh w-full flex items-center justify-center p-0 md:p-8">
            <div className="w-full h-dvh md:h-[932px] max-w-[430px] bg-white dark:bg-zinc-950 overflow-hidden md:rounded-[32px] md:shadow-[0_0_100px_rgba(0,0,0,0.5)]">
              <AppShell>{children}</AppShell>
            </div>
          </div>
        </Providers>
      </body>
    </html>
  );
}
