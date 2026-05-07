'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-store';
import { formatPrice } from '@/lib/utils';

interface Sub {
  id: string;
  status: string;
  cancelAtPeriodEnd: boolean;
  currentPeriodEnd: string | null;
  interval: 'MONTHLY' | 'YEARLY';
  plan: { name: string; code: string };
}

interface Payment {
  id: string;
  amount: number;
  currency: string;
  status: string;
  paidAt: string | null;
  createdAt: string;
  receiptUrl: string | null;
}

export default function SubscriptionPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [sub, setSub] = useState<Sub | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);

  useEffect(() => {
    if (!loading && !user) router.push('/auth/login?next=/account/subscription');
  }, [loading, user, router]);

  async function load() {
    const [s, p] = await Promise.all([api.get('/subscriptions/me'), api.get('/subscriptions/payments')]);
    setSub(s.data);
    setPayments(p.data);
  }

  useEffect(() => {
    if (user) load();
  }, [user]);

  async function cancel() {
    if (!sub) return;
    await api.post(`/payments/cancel`, {});
    await load();
  }

  async function resume() {
    await api.post(`/payments/resume`, {});
    await load();
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-12 md:px-8">
      <h1 className="text-3xl font-semibold text-silver-50">Subscription</h1>
      {sub ? (
        <div className="mt-6 rounded-md border border-ink-700 bg-ink-800 p-6">
          <div className="text-sm text-silver-400">Current plan</div>
          <div className="text-xl font-medium text-silver-50">{sub.plan.name}</div>
          <div className="mt-1 text-sm text-silver-300">
            Status: <span className="text-silver-50">{sub.status}</span> · Renews{' '}
            {sub.currentPeriodEnd ? new Date(sub.currentPeriodEnd).toLocaleDateString() : 'soon'}
            {sub.cancelAtPeriodEnd && ' · cancellation pending'}
          </div>
          <div className="mt-4 flex gap-3">
            {sub.cancelAtPeriodEnd ? (
              <Button onClick={resume}>Resume subscription</Button>
            ) : (
              <Button variant="danger" onClick={cancel}>
                Cancel subscription
              </Button>
            )}
            <Link
              href="/subscriptions"
              className="inline-flex h-11 items-center rounded-md border border-silver-400/40 px-4 text-sm font-medium text-silver-100 hover:bg-ink-700"
            >
              Change plan
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 rounded-md border border-ink-700 bg-ink-800 p-6">
          <p className="text-sm text-silver-300">You don’t have an active subscription.</p>
          <Link
            href="/subscriptions"
            className="mt-3 inline-flex h-11 items-center rounded-md bg-silver-50 px-4 text-sm font-medium text-ink-950 hover:bg-silver-100"
          >
            See plans
          </Link>
        </div>
      )}

      <h2 className="mt-10 text-lg font-medium text-silver-50">Payment history</h2>
      <div className="mt-3 overflow-hidden rounded-md border border-ink-700">
        <table className="w-full text-sm">
          <thead className="bg-ink-800 text-silver-300">
            <tr>
              <th className="px-4 py-2 text-left text-xs uppercase tracking-wider">Date</th>
              <th className="px-4 py-2 text-left text-xs uppercase tracking-wider">Amount</th>
              <th className="px-4 py-2 text-left text-xs uppercase tracking-wider">Status</th>
              <th className="px-4 py-2 text-left text-xs uppercase tracking-wider">Receipt</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p.id} className="border-t border-ink-700 bg-ink-900">
                <td className="px-4 py-3 text-silver-200">
                  {new Date(p.paidAt ?? p.createdAt).toLocaleDateString()}
                </td>
                <td className="px-4 py-3 text-silver-200">{formatPrice(p.amount, p.currency)}</td>
                <td className="px-4 py-3 text-silver-200">{p.status}</td>
                <td className="px-4 py-3 text-silver-200">
                  {p.receiptUrl ? (
                    <a href={p.receiptUrl} target="_blank" rel="noreferrer" className="underline">
                      View
                    </a>
                  ) : (
                    '—'
                  )}
                </td>
              </tr>
            ))}
            {payments.length === 0 && (
              <tr>
                <td colSpan={4} className="bg-ink-900 px-4 py-6 text-center text-sm text-silver-400">
                  No payments yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
