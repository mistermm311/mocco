'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { formatPrice } from '@/lib/utils';

interface Overview {
  users: { total: number; thisMonth: number };
  titles: { total: number };
  subscriptions: { active: number };
  revenue: { monthCents: number; totalCents: number };
  topTitles: { id: string; slug: string; title: string; posterUrl: string | null; plays: number }[];
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<Overview | null>(null);
  const [series, setSeries] = useState<{ date: string; amount: number }[]>([]);

  useEffect(() => {
    api.get('/admin/analytics/overview').then((r) => setData(r.data));
    api.get('/admin/analytics/revenue').then((r) => setSeries(r.data));
  }, []);

  if (!data) return <p className="text-sm text-silver-400">Loading…</p>;

  const max = Math.max(1, ...series.map((s) => s.amount));

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-semibold text-silver-50">Overview</h1>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card label="Users" value={data.users.total} sub={`+${data.users.thisMonth} this month`} />
        <Card label="Titles" value={data.titles.total} />
        <Card label="Active subs" value={data.subscriptions.active} />
        <Card label="Revenue / month" value={formatPrice(data.revenue.monthCents)} sub={`Total ${formatPrice(data.revenue.totalCents)}`} />
      </div>

      <section className="rounded-md border border-ink-700 bg-ink-800 p-5">
        <div className="mb-4 text-sm font-medium text-silver-50">Revenue (last 30 days)</div>
        <div className="flex h-32 items-end gap-1">
          {series.map((s) => (
            <div key={s.date} className="flex flex-1 flex-col items-center" title={`${s.date} · ${formatPrice(s.amount)}`}>
              <div className="w-full rounded-t bg-silver-50" style={{ height: `${(s.amount / max) * 100}%` }} />
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-md border border-ink-700 bg-ink-800 p-5">
        <div className="mb-4 text-sm font-medium text-silver-50">Top titles</div>
        <ul className="space-y-2">
          {data.topTitles.map((t) => (
            <li key={t.id} className="flex items-center gap-3">
              {t.posterUrl && <img src={t.posterUrl} alt="" className="h-10 w-7 rounded object-cover" />}
              <span className="flex-1 text-sm text-silver-200">{t.title}</span>
              <span className="text-xs text-silver-400">{t.plays} plays</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Card({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="rounded-md border border-ink-700 bg-ink-800 p-5">
      <div className="text-xs uppercase tracking-wider text-silver-400">{label}</div>
      <div className="mt-1 text-2xl font-semibold text-silver-50">{value}</div>
      {sub && <div className="mt-1 text-xs text-silver-300">{sub}</div>}
    </div>
  );
}
