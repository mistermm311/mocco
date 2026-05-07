'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/lib/auth-store';
import { api } from '@/lib/api';

export default function AccountPage() {
  const router = useRouter();
  const { user, loading, hydrate, signOut } = useAuth();
  const [fullName, setFullName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [language, setLanguage] = useState('en');
  const [pwd, setPwd] = useState({ current: '', next: '' });
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (loading) return;
    if (!user) router.push('/auth/login?next=/account');
    else {
      setFullName(user.fullName ?? '');
      setAvatarUrl(user.avatarUrl ?? '');
      setLanguage(user.preferredLanguage ?? 'en');
    }
  }, [user, loading, router]);

  if (!user) return null;

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    await api.patch('/users/me', { fullName, avatarUrl, preferredLanguage: language });
    await hydrate();
    setMsg('Profile updated');
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api.post('/auth/change-password', { currentPassword: pwd.current, newPassword: pwd.next });
      setMsg('Password updated');
      setPwd({ current: '', next: '' });
    } catch (err: any) {
      setMsg(err?.response?.data?.message ?? 'Failed to update password');
    }
  }

  async function logoutAll() {
    await api.post('/auth/logout-all', {});
    await signOut();
    router.push('/');
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-12 md:px-8">
      <h1 className="text-3xl font-semibold text-silver-50">Account</h1>
      <nav className="mt-4 flex flex-wrap gap-3 text-sm">
        <Link className="text-silver-300 hover:text-silver-100" href="/account">Profile</Link>
        <Link className="text-silver-300 hover:text-silver-100" href="/account/history">History</Link>
        <Link className="text-silver-300 hover:text-silver-100" href="/account/favorites">Favorites</Link>
        <Link className="text-silver-300 hover:text-silver-100" href="/account/watchlist">Watchlist</Link>
        <Link className="text-silver-300 hover:text-silver-100" href="/account/devices">Devices</Link>
        <Link className="text-silver-300 hover:text-silver-100" href="/account/subscription">Subscription</Link>
      </nav>

      {msg && <div className="mt-4 rounded-md bg-ink-700 px-3 py-2 text-sm text-silver-100">{msg}</div>}

      <section className="mt-8 rounded-md border border-ink-700 bg-ink-800 p-6">
        <h2 className="mb-4 text-lg font-medium text-silver-50">Profile</h2>
        <form onSubmit={saveProfile} className="space-y-4">
          <Input label="Email" value={user.email} disabled />
          <Input label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          <Input label="Avatar URL" value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} />
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium uppercase tracking-wider text-silver-300">Language</span>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="h-11 rounded-md border border-ink-500 bg-ink-700 px-3 text-silver-50"
            >
              <option value="en">English</option>
              <option value="ru">Русский</option>
            </select>
          </label>
          <Button type="submit">Save</Button>
        </form>
      </section>

      <section className="mt-8 rounded-md border border-ink-700 bg-ink-800 p-6">
        <h2 className="mb-4 text-lg font-medium text-silver-50">Change password</h2>
        <form onSubmit={changePassword} className="space-y-4">
          <Input
            label="Current password"
            type="password"
            value={pwd.current}
            onChange={(e) => setPwd((p) => ({ ...p, current: e.target.value }))}
          />
          <Input
            label="New password"
            type="password"
            minLength={8}
            value={pwd.next}
            onChange={(e) => setPwd((p) => ({ ...p, next: e.target.value }))}
          />
          <Button type="submit">Update password</Button>
        </form>
      </section>

      <section className="mt-8 rounded-md border border-ink-700 bg-ink-800 p-6">
        <h2 className="mb-2 text-lg font-medium text-silver-50">Security</h2>
        <p className="mb-4 text-sm text-silver-300">Sign out from all devices in case you suspect unauthorised access.</p>
        <Button variant="danger" onClick={logoutAll}>
          Logout all devices
        </Button>
      </section>
    </div>
  );
}
