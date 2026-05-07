'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2, Monitor } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-store';
import { Button } from '@/components/ui/Button';

interface Device {
  id: string;
  name: string;
  os: string | null;
  browser: string | null;
  lastSeenAt: string;
  isCurrent: boolean;
}

export default function DevicesPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [items, setItems] = useState<Device[]>([]);

  useEffect(() => {
    if (!loading && !user) router.push('/auth/login?next=/account/devices');
  }, [loading, user, router]);

  async function load() {
    const r = await api.get('/users/devices');
    setItems(r.data);
  }

  useEffect(() => {
    if (user) load();
  }, [user]);

  async function revoke(id: string) {
    await api.delete(`/users/devices/${id}`);
    await load();
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-12 md:px-8">
      <h1 className="text-3xl font-semibold text-silver-50">Devices</h1>
      <p className="mt-1 text-sm text-silver-400">All devices that are currently signed in to your account.</p>
      <ul className="mt-6 space-y-3">
        {items.map((d) => (
          <li key={d.id} className="flex items-center justify-between rounded-md border border-ink-700 bg-ink-800 p-4">
            <div className="flex items-center gap-3">
              <Monitor className="text-silver-200" size={18} />
              <div>
                <div className="text-sm font-medium text-silver-50">
                  {d.name} {d.isCurrent && <span className="ml-1 text-xs text-silver-400">(this device)</span>}
                </div>
                <div className="text-xs text-silver-400">
                  {d.os ?? 'Unknown OS'} · {d.browser ?? 'Unknown browser'} · last seen{' '}
                  {new Date(d.lastSeenAt).toLocaleString()}
                </div>
              </div>
            </div>
            {!d.isCurrent && (
              <Button variant="ghost" size="sm" onClick={() => revoke(d.id)} aria-label="Revoke">
                <Trash2 size={14} />
              </Button>
            )}
          </li>
        ))}
        {items.length === 0 && <p className="text-sm text-silver-400">No devices.</p>}
      </ul>
    </div>
  );
}
