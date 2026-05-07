'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { api } from '@/lib/api';

export default function VerifyPage() {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [kind, setKind] = useState<'EMAIL' | 'PHONE'>('EMAIL');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api.post('/auth/verify', { kind, code });
      router.push('/');
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Invalid code');
    } finally {
      setLoading(false);
    }
  }

  async function resend() {
    try {
      await api.post('/auth/resend-code', { kind });
    } catch {
      // ignore
    }
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-5 py-12">
      <h1 className="mb-1 text-2xl font-semibold text-silver-50">Verify your account</h1>
      <p className="mb-6 text-sm text-silver-300">
        Enter the {kind === 'EMAIL' ? 'email' : 'SMS'} code we sent you.
      </p>
      <div className="mb-4 flex gap-2 text-xs">
        {(['EMAIL', 'PHONE'] as const).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setKind(k)}
            className={`rounded-md px-3 py-1.5 ${kind === k ? 'bg-silver-50 text-ink-950' : 'bg-ink-700 text-silver-100'}`}
          >
            {k === 'EMAIL' ? 'Email' : 'Phone'}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className="space-y-4">
        <Input
          label="Verification code"
          maxLength={8}
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        {error && <p className="text-sm text-red-400">{error}</p>}
        <Button type="submit" fullWidth loading={loading}>
          Verify
        </Button>
      </form>
      <button
        type="button"
        onClick={resend}
        className="mt-4 text-sm text-silver-300 hover:text-silver-100"
      >
        Resend code
      </button>
    </div>
  );
}
