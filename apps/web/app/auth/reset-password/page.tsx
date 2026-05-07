'use client';
import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { api } from '@/lib/api';

export default function ResetPasswordPage() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get('token') ?? '';
  const [password, setPwd] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    if (!token) {
      setError('Missing reset token');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await api.post('/auth/reset-password', { token, newPassword: password });
      router.push('/auth/login');
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Could not reset password');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col justify-center px-5 py-12">
      <h1 className="mb-2 text-2xl font-semibold text-silver-50">Set a new password</h1>
      <form onSubmit={submit} className="space-y-4">
        <Input
          label="New password"
          type="password"
          minLength={8}
          required
          value={password}
          onChange={(e) => setPwd(e.target.value)}
        />
        <Input
          label="Confirm password"
          type="password"
          minLength={8}
          required
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
        {error && <p className="text-sm text-red-400">{error}</p>}
        <Button type="submit" fullWidth loading={loading}>
          Update password
        </Button>
      </form>
    </div>
  );
}
