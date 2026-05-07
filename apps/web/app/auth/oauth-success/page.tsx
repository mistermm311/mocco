'use client';
import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { setAccessToken } from '@/lib/api';
import { useAuth } from '@/lib/auth-store';

export default function OAuthSuccessPage() {
  const router = useRouter();
  const params = useSearchParams();
  const hydrate = useAuth((s) => s.hydrate);

  useEffect(() => {
    const token = params.get('token');
    if (token) {
      setAccessToken(token);
      hydrate().then(() => router.push('/'));
    } else {
      router.push('/auth/login');
    }
  }, [params, router, hydrate]);

  return (
    <div className="mx-auto py-20 text-center text-sm text-silver-300">Signing you in…</div>
  );
}
