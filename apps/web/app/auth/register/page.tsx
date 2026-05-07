'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/lib/auth-store';
import { useT } from '@/lib/i18n';

export default function RegisterPage() {
  const t = useT();
  const router = useRouter();
  const { signUp } = useAuth();
  const [form, setForm] = useState({
    email: '',
    phone: '',
    password: '',
    passwordConfirm: '',
    fullName: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function update<K extends keyof typeof form>(key: K, v: string) {
    setForm((f) => ({ ...f, [key]: v }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (form.password !== form.passwordConfirm) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await signUp(form);
      router.push('/auth/verify');
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Could not register');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-5 py-12">
      <h1 className="mb-1 text-2xl font-semibold text-silver-50">{t('auth.signup')}</h1>
      <p className="mb-6 text-sm text-silver-300">Start your premium MOCCO experience.</p>
      <form onSubmit={submit} className="space-y-4">
        <Input label="Full name" value={form.fullName} onChange={(e) => update('fullName', e.target.value)} />
        <Input
          label={t('auth.email')}
          type="email"
          autoComplete="email"
          required
          value={form.email}
          onChange={(e) => update('email', e.target.value)}
        />
        <Input
          label={t('auth.phone')}
          type="tel"
          autoComplete="tel"
          value={form.phone}
          onChange={(e) => update('phone', e.target.value)}
        />
        <Input
          label={t('auth.password')}
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={form.password}
          onChange={(e) => update('password', e.target.value)}
        />
        <Input
          label={t('auth.confirm')}
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={form.passwordConfirm}
          onChange={(e) => update('passwordConfirm', e.target.value)}
        />
        {error && <p className="text-sm text-red-400">{error}</p>}
        <Button type="submit" fullWidth loading={loading}>
          {t('auth.signup')}
        </Button>
      </form>
      <Link href="/auth/login" className="mt-6 block text-center text-sm text-silver-300 hover:text-silver-100">
        {t('auth.have_account')}
      </Link>
    </div>
  );
}
