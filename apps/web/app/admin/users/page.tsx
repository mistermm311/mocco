'use client';
import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';

interface AdminUser {
  id: string;
  email: string;
  fullName: string | null;
  role: 'USER' | 'ADMIN';
  emailVerifiedAt: string | null;
  createdAt: string;
  subscriptions: Array<{ plan: { name: string }; status: string }>;
}

export default function AdminUsersPage() {
  const [items, setItems] = useState<AdminUser[]>([]);
  const [q, setQ] = useState('');

  const load = useCallback(async () => {
    const r = await api.get('/admin/users', { params: { pageSize: 50, q: q || undefined } });
    setItems(r.data.items);
  }, [q]);

  useEffect(() => {
    load();
  }, [load]);

  async function setRole(id: string, role: 'USER' | 'ADMIN') {
    await api.patch(`/admin/users/${id}`, { role });
    await load();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold text-silver-50">Users</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          load();
        }}
        className="flex gap-2"
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search email or name…"
          className="h-11 flex-1 rounded-md border border-ink-500 bg-ink-800 px-3 text-silver-50 outline-none focus:border-silver-300"
        />
        <button
          type="submit"
          className="h-11 rounded-md bg-silver-50 px-5 text-sm font-medium text-ink-950 hover:bg-silver-100"
        >
          Search
        </button>
      </form>

      <div className="overflow-hidden rounded-md border border-ink-700">
        <table className="w-full text-sm">
          <thead className="bg-ink-800 text-silver-300">
            <tr>
              <th className="px-4 py-2 text-left text-xs uppercase tracking-wider">Email</th>
              <th className="px-4 py-2 text-left text-xs uppercase tracking-wider">Name</th>
              <th className="px-4 py-2 text-left text-xs uppercase tracking-wider">Plan</th>
              <th className="px-4 py-2 text-left text-xs uppercase tracking-wider">Role</th>
              <th className="px-4 py-2 text-left text-xs uppercase tracking-wider">Joined</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {items.map((u) => (
              <tr key={u.id} className="border-t border-ink-700 bg-ink-900">
                <td className="px-4 py-3 text-silver-100">{u.email}</td>
                <td className="px-4 py-3 text-silver-300">{u.fullName ?? '—'}</td>
                <td className="px-4 py-3 text-silver-300">{u.subscriptions[0]?.plan?.name ?? '—'}</td>
                <td className="px-4 py-3 text-silver-300">{u.role}</td>
                <td className="px-4 py-3 text-silver-300">{new Date(u.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    className="text-xs text-silver-300 hover:text-silver-100"
                    onClick={() => setRole(u.id, u.role === 'ADMIN' ? 'USER' : 'ADMIN')}
                  >
                    {u.role === 'ADMIN' ? 'Demote' : 'Promote'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
