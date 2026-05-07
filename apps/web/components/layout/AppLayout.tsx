'use client';
import { useEffect } from 'react';
import { Header } from './Header';
import { Footer } from './Footer';
import { useAuth } from '@/lib/auth-store';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const hydrate = useAuth((s) => s.hydrate);
  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <div className="flex min-h-screen flex-col bg-ink-950">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
