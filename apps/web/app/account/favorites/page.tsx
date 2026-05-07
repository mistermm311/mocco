'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { TitleCard } from '@/components/title/TitleCard';
import { api, type Title } from '@/lib/api';
import { useAuth } from '@/lib/auth-store';

export default function FavoritesPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [items, setItems] = useState<Title[]>([]);

  useEffect(() => {
    if (!loading && !user) router.push('/auth/login?next=/account/favorites');
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    api.get('/watch/favorites').then((r) => setItems(r.data));
  }, [user]);

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 md:px-8">
      <h1 className="text-3xl font-semibold text-silver-50">Favorites</h1>
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">
        {items.map((t) => (
          <TitleCard key={t.id} title={t} />
        ))}
      </div>
      {items.length === 0 && <p className="mt-6 text-sm text-silver-400">Nothing in favorites yet.</p>}
    </div>
  );
}
