'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { api } from '@/lib/api';

interface AdminTitle {
  id: string;
  slug: string;
  title: string;
  releaseYear: number;
  type: string;
  category: string;
  isPublished: boolean;
  posterUrl: string | null;
}

export default function AdminCatalogPage() {
  const [items, setItems] = useState<AdminTitle[]>([]);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    type: 'MOVIE',
    category: 'MOVIE',
    slug: '',
    title: '',
    description: '',
    posterUrl: '',
    backdropUrl: '',
    hlsUrl: '',
    trailerUrl: '',
    releaseYear: new Date().getFullYear(),
    duration: 0,
    country: '',
    director: '',
    cast: '',
    genreSlugs: '',
    isPublished: true,
    isFeatured: false,
  });

  async function load() {
    const r = await api.get('/admin/catalog/titles', { params: { pageSize: 50 } });
    setItems(r.data.items);
  }

  useEffect(() => {
    load();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const payload = {
        ...form,
        releaseYear: Number(form.releaseYear),
        duration: form.duration ? Number(form.duration) : undefined,
        cast: form.cast.split(',').map((s) => s.trim()).filter(Boolean),
        genreSlugs: form.genreSlugs.split(',').map((s) => s.trim()).filter(Boolean),
      };
      await api.post('/admin/catalog/titles', payload);
      setForm((f) => ({ ...f, slug: '', title: '', description: '' }));
      await load();
    } finally {
      setCreating(false);
    }
  }

  async function remove(id: string) {
    if (!confirm('Delete this title?')) return;
    await api.delete(`/admin/catalog/titles/${id}`);
    await load();
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-semibold text-silver-50">Catalog</h1>

      <section className="rounded-md border border-ink-700 bg-ink-800 p-6">
        <h2 className="mb-4 text-lg font-medium text-silver-50">Add new title</h2>
        <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
          <Input label="Slug" value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))} required />
          <Input label="Title" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} required />
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium uppercase tracking-wider text-silver-300">Type</span>
            <select
              className="h-11 rounded-md border border-ink-500 bg-ink-700 px-3 text-silver-50"
              value={form.type}
              onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
            >
              <option value="MOVIE">Movie</option>
              <option value="SERIES">Series</option>
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium uppercase tracking-wider text-silver-300">Category</span>
            <select
              className="h-11 rounded-md border border-ink-500 bg-ink-700 px-3 text-silver-50"
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            >
              <option value="MOVIE">Movie</option>
              <option value="SERIES">Series</option>
              <option value="ANIMATION">Animation</option>
              <option value="ANIME">Anime</option>
              <option value="DOCUMENTARY">Documentary</option>
            </select>
          </label>
          <Input label="Year" type="number" value={form.releaseYear} onChange={(e) => setForm((f) => ({ ...f, releaseYear: Number(e.target.value) }))} />
          <Input label="Country" value={form.country} onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))} />
          <Input label="Poster URL" value={form.posterUrl} onChange={(e) => setForm((f) => ({ ...f, posterUrl: e.target.value }))} />
          <Input label="Backdrop URL" value={form.backdropUrl} onChange={(e) => setForm((f) => ({ ...f, backdropUrl: e.target.value }))} />
          <Input label="HLS URL" value={form.hlsUrl} onChange={(e) => setForm((f) => ({ ...f, hlsUrl: e.target.value }))} />
          <Input label="Trailer URL" value={form.trailerUrl} onChange={(e) => setForm((f) => ({ ...f, trailerUrl: e.target.value }))} />
          <Input label="Director" value={form.director} onChange={(e) => setForm((f) => ({ ...f, director: e.target.value }))} />
          <Input label="Cast (comma separated)" value={form.cast} onChange={(e) => setForm((f) => ({ ...f, cast: e.target.value }))} />
          <Input label="Genres (comma separated slugs)" value={form.genreSlugs} onChange={(e) => setForm((f) => ({ ...f, genreSlugs: e.target.value }))} />
          <Input label="Duration (sec)" type="number" value={form.duration} onChange={(e) => setForm((f) => ({ ...f, duration: Number(e.target.value) }))} />
          <label className="md:col-span-2 flex flex-col gap-1.5">
            <span className="text-xs font-medium uppercase tracking-wider text-silver-300">Description</span>
            <textarea
              rows={3}
              className="rounded-md border border-ink-500 bg-ink-800 p-3 text-silver-50"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              required
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-silver-200">
            <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm((f) => ({ ...f, isFeatured: e.target.checked }))} />
            Featured
          </label>
          <label className="flex items-center gap-2 text-sm text-silver-200">
            <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))} />
            Published
          </label>
          <div className="md:col-span-2">
            <Button type="submit" loading={creating}>
              Create title
            </Button>
          </div>
        </form>
      </section>

      <section className="rounded-md border border-ink-700">
        <table className="w-full text-sm">
          <thead className="bg-ink-800 text-silver-300">
            <tr>
              <th className="px-4 py-2 text-left text-xs uppercase tracking-wider">Title</th>
              <th className="px-4 py-2 text-left text-xs uppercase tracking-wider">Type</th>
              <th className="px-4 py-2 text-left text-xs uppercase tracking-wider">Category</th>
              <th className="px-4 py-2 text-left text-xs uppercase tracking-wider">Year</th>
              <th className="px-4 py-2 text-left text-xs uppercase tracking-wider">Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {items.map((it) => (
              <tr key={it.id} className="border-t border-ink-700 bg-ink-900">
                <td className="px-4 py-3">
                  <Link href={`/title/${it.slug}`} className="text-silver-50 hover:underline">
                    {it.title}
                  </Link>
                </td>
                <td className="px-4 py-3 text-silver-300">{it.type}</td>
                <td className="px-4 py-3 text-silver-300">{it.category}</td>
                <td className="px-4 py-3 text-silver-300">{it.releaseYear}</td>
                <td className="px-4 py-3 text-silver-300">{it.isPublished ? 'Published' : 'Draft'}</td>
                <td className="px-4 py-3 text-right">
                  <button className="text-xs text-red-400 hover:text-red-300" onClick={() => remove(it.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
