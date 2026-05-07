'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api, type Title } from '@/lib/api';
import { useAuth } from '@/lib/auth-store';

interface Entry {
  id: string;
  positionSec: number;
  durationSec: number;
  title: Title;
}

export default function HistoryPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [items, setItems] = useState<Entry[]>([]);

  useEffect(() => {
    if (!loading && !user) router.push('/auth/login?next=/account/history');
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    api.get('/watch/history').then((r) => setItems(r.data.items));
  }, [user]);

  return (
    <div className="mx-auto max-w-5xl px-5 py-12 md:px-8">
      <h1 className="text-3xl font-semibold text-silver-50">Watch history</h1>
      <ul className="mt-6 space-y-3">
        {items.map((e) => (
          <li key={e.id} className="flex items-center gap-4 rounded-md border border-ink-700 bg-ink-800 p-3">
            <Link href={`/title/${e.title.slug}`} className="block h-20 w-32 flex-none overflow-hidden rounded">
              {e.title.posterUrl && <img src={e.title.posterUrl} alt="" className="h-full w-full object-cover" />}
            </Link>
            <div className="flex-1">
              <Link href={`/title/${e.title.slug}`} className="text-sm font-medium text-silver-50 hover:underline">
                {e.title.title}
              </Link>
              <div className="mt-1 h-1 w-full rounded-full bg-ink-600">
                <div
                  className="h-full rounded-full bg-silver-50"
                  style={{ width: `${Math.min(100, (e.positionSec / Math.max(1, e.durationSec)) * 100)}%` }}
                />
              </div>
              <div className="mt-1 text-xs text-silver-400">
                {Math.round((e.positionSec / Math.max(1, e.durationSec)) * 100)}% watched
              </div>
            </div>
            <Link
              href={`/watch/${e.title.slug}`}
              className="rounded-md bg-silver-50 px-3 py-1.5 text-xs font-medium text-ink-950 hover:bg-silver-100"
            >
              Continue
            </Link>
          </li>
        ))}
        {items.length === 0 && <p className="text-sm text-silver-400">No watch history yet.</p>}
      </ul>
    </div>
  );
}
