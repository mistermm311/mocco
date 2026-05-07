'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-store';
import { cn } from '@/lib/utils';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!user) router.push('/auth/login?next=/admin');
    else if (user.role !== 'ADMIN') router.push('/');
  }, [user, loading, router]);

  if (!user || user.role !== 'ADMIN') return null;

  const links = [
    { href: '/admin', label: 'Overview' },
    { href: '/admin/catalog', label: 'Catalog' },
    { href: '/admin/users', label: 'Users' },
  ];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-10 md:flex-row md:px-8">
      <aside className="md:w-56 md:flex-none">
        <div className="text-xs uppercase tracking-brand text-silver-400">Admin</div>
        <nav className="mt-3 flex flex-row gap-2 md:flex-col">
          {links.map((l) => {
            const active = l.href === '/admin' ? path === '/admin' : path.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  'rounded-md px-3 py-2 text-sm transition',
                  active ? 'bg-ink-700 text-silver-50' : 'text-silver-300 hover:bg-ink-800 hover:text-silver-100',
                )}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="flex-1">{children}</div>
    </div>
  );
}
