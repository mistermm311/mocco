'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Search, User, Globe, LogOut } from 'lucide-react';
import { useAuth } from '@/lib/auth-store';
import { useLocale, useT } from '@/lib/i18n';
import { cn } from '@/lib/utils';

export function Header() {
  const path = usePathname();
  const router = useRouter();
  const t = useT();
  const { user, signOut } = useAuth();
  const { locale, setLocale } = useLocale();
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links: { href: string; label: string }[] = [
    { href: '/', label: t('nav.home') },
    { href: '/catalog', label: t('nav.catalog') },
    { href: '/subscriptions', label: t('nav.subscriptions') },
  ];

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full border-b border-transparent transition-all',
        scrolled ? 'bg-ink-950/85 backdrop-blur-md border-ink-700' : 'bg-transparent',
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-5 md:px-8">
        <Link href="/" className="text-xl font-semibold tracking-brand text-silver-50">
          MOCCO
        </Link>
        <nav className="hidden gap-6 md:flex">
          {links.map((l) => {
            const active = l.href === '/' ? path === '/' : path.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  'text-sm transition-colors',
                  active ? 'text-silver-50' : 'text-silver-300 hover:text-silver-100',
                )}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <button
            type="button"
            aria-label="Search"
            onClick={() => router.push('/catalog')}
            className="hidden rounded-md p-2 text-silver-300 hover:bg-ink-700 hover:text-silver-50 md:inline-flex"
          >
            <Search size={18} />
          </button>
          <button
            type="button"
            aria-label="Toggle language"
            onClick={() => setLocale(locale === 'en' ? 'ru' : 'en')}
            className="inline-flex items-center gap-1.5 rounded-md p-2 text-silver-300 hover:bg-ink-700 hover:text-silver-50"
          >
            <Globe size={16} />
            <span className="text-xs font-medium uppercase">{locale}</span>
          </button>
          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu((v) => !v)}
                className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-ink-500 bg-ink-700 text-silver-50"
              >
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="text-xs font-medium uppercase">
                    {user.fullName?.charAt(0) ?? user.email.charAt(0)}
                  </span>
                )}
              </button>
              {openMenu && (
                <div
                  className="absolute right-0 top-11 w-56 overflow-hidden rounded-md border border-ink-500 bg-ink-800 shadow-xl"
                  onClick={() => setOpenMenu(false)}
                >
                  <Link
                    href="/account"
                    className="flex items-center gap-2 px-4 py-3 text-sm text-silver-100 hover:bg-ink-700"
                  >
                    <User size={14} /> {t('nav.account')}
                  </Link>
                  {user.role === 'ADMIN' && (
                    <Link
                      href="/admin"
                      className="block px-4 py-3 text-sm text-silver-100 hover:bg-ink-700"
                    >
                      Admin
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={async () => {
                      await signOut();
                      router.push('/');
                    }}
                    className="flex w-full items-center gap-2 border-t border-ink-700 px-4 py-3 text-left text-sm text-silver-100 hover:bg-ink-700"
                  >
                    <LogOut size={14} /> {t('nav.signout')}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/auth/login"
                className="hidden text-sm text-silver-200 hover:text-silver-50 md:inline"
              >
                {t('nav.signin')}
              </Link>
              <Link
                href="/auth/register"
                className="inline-flex h-9 items-center rounded-md bg-silver-50 px-4 text-sm font-medium text-ink-950 hover:bg-silver-100"
              >
                {t('nav.signup')}
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
