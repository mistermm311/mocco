'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check } from 'lucide-react';
import { api, type Plan } from '@/lib/api';
import { useAuth } from '@/lib/auth-store';
import { Button } from '@/components/ui/Button';
import { useT } from '@/lib/i18n';
import { cn, formatPrice } from '@/lib/utils';

export default function SubscriptionsPage() {
  const t = useT();
  const router = useRouter();
  const { user } = useAuth();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [interval, setInterval] = useState<'MONTHLY' | 'YEARLY'>('MONTHLY');
  const [currentCode, setCurrentCode] = useState<string | null>(null);
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  useEffect(() => {
    api.get<Plan[]>('/subscriptions/plans').then((r) => setPlans(r.data));
    if (user) {
      api.get('/subscriptions/me').then((r) => setCurrentCode(r.data?.plan?.code ?? null)).catch(() => null);
    }
  }, [user]);

  async function subscribe(plan: Plan) {
    if (!user) return router.push(`/auth/login?next=/subscriptions`);
    setLoadingPlan(plan.code);
    try {
      const res = await api.post('/payments/checkout', { planCode: plan.code, interval });
      if (res.data.url) {
        window.location.href = res.data.url;
      } else if (res.data.dev) {
        router.push('/account/subscription');
      }
    } finally {
      setLoadingPlan(null);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 md:px-8">
      <div className="text-center">
        <h1 className="text-4xl font-semibold tracking-brand text-silver-50 md:text-5xl">Choose your plan</h1>
        <p className="mt-3 text-sm text-silver-300">Cancel or change anytime. No hidden fees.</p>
      </div>

      <div className="mt-8 flex justify-center">
        <div className="inline-flex rounded-full border border-ink-500 bg-ink-800 p-1">
          {(['MONTHLY', 'YEARLY'] as const).map((i) => (
            <button
              key={i}
              type="button"
              onClick={() => setInterval(i)}
              className={cn(
                'rounded-full px-5 py-2 text-xs font-medium uppercase tracking-wider transition',
                interval === i ? 'bg-silver-50 text-ink-950' : 'text-silver-200 hover:text-silver-50',
              )}
            >
              {t(i === 'MONTHLY' ? 'plans.monthly' : 'plans.yearly')}
              {i === 'YEARLY' && <span className="ml-2 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-300">−2 mo</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {plans.map((p) => {
          const price = interval === 'MONTHLY' ? p.monthlyPrice : p.yearlyPrice;
          const monthly = interval === 'MONTHLY' ? p.monthlyPrice : Math.round(p.yearlyPrice / 12);
          const isCurrent = currentCode === p.code;
          const featured = p.code === 'COMBO';
          return (
            <div
              key={p.id}
              className={cn(
                'relative flex flex-col rounded-md border bg-ink-800 p-6 transition',
                featured ? 'border-silver-200 shadow-lg shadow-silver-50/5' : 'border-ink-700',
              )}
            >
              {featured && (
                <span className="absolute right-4 top-4 rounded-full bg-silver-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ink-950">
                  Most popular
                </span>
              )}
              <div className="text-xs uppercase tracking-brand text-silver-400">{p.code}</div>
              <div className="mt-1 text-xl font-medium text-silver-50">{p.name}</div>
              <p className="mt-2 text-xs text-silver-300">{p.description}</p>
              <div className="mt-5">
                <div className="text-3xl font-semibold text-silver-50">
                  {formatPrice(price, p.currency)}
                </div>
                <div className="text-xs text-silver-400">
                  {interval === 'MONTHLY' ? 'per month' : `per year · ${formatPrice(monthly, p.currency)}/mo`}
                </div>
              </div>
              <ul className="mt-6 space-y-2 text-sm text-silver-200">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check size={14} className="mt-1 text-silver-50" /> {f}
                  </li>
                ))}
                <li className="flex items-start gap-2">
                  <Check size={14} className="mt-1 text-silver-50" /> {p.maxDevices} simultaneous devices
                </li>
                {p.supports4k && (
                  <li className="flex items-start gap-2">
                    <Check size={14} className="mt-1 text-silver-50" /> 4K Ultra HD
                  </li>
                )}
                {p.supportsOffline && (
                  <li className="flex items-start gap-2">
                    <Check size={14} className="mt-1 text-silver-50" /> Offline downloads
                  </li>
                )}
              </ul>
              <div className="mt-auto pt-6">
                <Button
                  fullWidth
                  variant={featured ? 'primary' : 'outline'}
                  onClick={() => subscribe(p)}
                  loading={loadingPlan === p.code}
                  disabled={isCurrent}
                >
                  {isCurrent ? t('plans.current') : t('plans.subscribe')}
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      <ComparisonTable plans={plans} />
    </div>
  );
}

function ComparisonTable({ plans }: { plans: Plan[] }) {
  if (plans.length === 0) return null;
  const features: { label: string; resolve: (p: Plan) => string }[] = [
    { label: 'Movies', resolve: (p) => (p.includesMovies ? '✓' : '—') },
    { label: 'Series', resolve: (p) => (p.includesSeries ? '✓' : '—') },
    { label: 'Devices', resolve: (p) => String(p.maxDevices) },
    { label: '4K UHD', resolve: (p) => (p.supports4k ? '✓' : '—') },
    { label: 'Offline', resolve: (p) => (p.supportsOffline ? '✓' : '—') },
  ];
  return (
    <div className="mt-16 overflow-hidden rounded-md border border-ink-700">
      <table className="w-full text-sm">
        <thead className="bg-ink-800 text-silver-300">
          <tr>
            <th className="px-4 py-3 text-left text-xs uppercase tracking-wider">Feature</th>
            {plans.map((p) => (
              <th key={p.id} className="px-4 py-3 text-left text-xs uppercase tracking-wider">
                {p.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {features.map((f) => (
            <tr key={f.label} className="border-t border-ink-700 bg-ink-900">
              <td className="px-4 py-3 text-silver-200">{f.label}</td>
              {plans.map((p) => (
                <td key={p.id} className="px-4 py-3 text-silver-100">
                  {f.resolve(p)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
