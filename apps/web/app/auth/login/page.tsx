'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/lib/auth-store';
import { useT } from '@/lib/i18n';

export default function LoginPage() {
  const t = useT();
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get('next') ?? '/';
  const { signIn } = useAuth();
  const [identifier, setId] = useState('');
  const [password, setPwd] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await signIn(identifier, password);
      router.push(next);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Could not sign in');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-5 py-12">
      <h1 className="mb-1 text-2xl font-semibold text-silver-50">{t('auth.signin')}</h1>
      <p className="mb-6 text-sm text-silver-300">Welcome back to MOCCO.</p>
      <form onSubmit={submit} className="space-y-4">
        <Input
          label="Email or phone"
          autoComplete="username"
          value={identifier}
          onChange={(e) => setId(e.target.value)}
          required
        />
        <Input
          label={t('auth.password')}
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPwd(e.target.value)}
          required
        />
        {error && <p className="text-sm text-red-400">{error}</p>}
        <Button type="submit" fullWidth loading={loading}>
          {t('auth.signin')}
        </Button>
      </form>
      <div className="mt-4 flex justify-between text-sm">
        <Link href="/auth/forgot" className="text-silver-300 hover:text-silver-100">
          {t('auth.forgot')}
        </Link>
        <Link href="/auth/register" className="text-silver-300 hover:text-silver-100">
          {t('auth.no_account')}
        </Link>
      </div>
      <a
        href={`${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api'}/auth/google`}
        className="mt-4 inline-flex h-11 items-center justify-center rounded-md border border-silver-400/40 text-sm font-medium text-silver-100 hover:bg-ink-700"
      >
        Continue with Google
      </a>
    </div>
  );
}
