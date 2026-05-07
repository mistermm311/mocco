'use client';
import { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { TitleCard } from '@/components/title/TitleCard';
import { Skeleton } from '@/components/ui/Skeleton';
import { api, type Title } from '@/lib/api';
import { useT } from '@/lib/i18n';
import { cn } from '@/lib/utils';

type SortKey = 'newest' | 'rating' | 'popular' | 'title';

interface Genre {
  id: string;
  slug: string;
  name: string;
}

interface Filters {
  q: string;
  category: string;
  genres: string[];
  sort: SortKey;
  yearFrom?: number;
  yearTo?: number;
  ratingFrom?: number;
}

const CATEGORIES = ['', 'MOVIE', 'SERIES', 'ANIMATION', 'ANIME', 'DOCUMENTARY'] as const;
const CURRENT_YEAR = new Date().getFullYear();

export default function CatalogPage() {
  const t = useT();
  const [filters, setFilters] = useState<Filters>({ q: '', category: '', genres: [], sort: 'newest' });
  const [items, setItems] = useState<Title[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    api.get<Genre[]>('/catalog/genres').then((r) => setGenres(r.data));
  }, []);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    const params: Record<string, string | number | string[]> = { sort: filters.sort, pageSize: 60 };
    if (filters.q) params.q = filters.q;
    if (filters.category) params.category = filters.category;
    if (filters.genres.length > 0) params.genres = filters.genres;
    if (filters.yearFrom) params.yearFrom = filters.yearFrom;
    if (filters.yearTo) params.yearTo = filters.yearTo;
    if (filters.ratingFrom !== undefined) params.ratingFrom = filters.ratingFrom;

    const controller = new AbortController();
    api
      .get('/catalog/titles', { params, signal: controller.signal })
      .then((r) => {
        if (!mounted) return;
        setItems(r.data.items);
        setLoading(false);
      })
      .catch(() => mounted && setLoading(false));
    return () => {
      mounted = false;
      controller.abort();
    };
  }, [filters]);

  const sortOptions = useMemo(
    () => [
      { value: 'newest', label: t('catalog.sort.newest') },
      { value: 'rating', label: t('catalog.sort.rating') },
      { value: 'popular', label: t('catalog.sort.popular') },
      { value: 'title', label: t('catalog.sort.title') },
    ],
    [t],
  );

  function toggleGenre(slug: string) {
    setFilters((f) => ({
      ...f,
      genres: f.genres.includes(slug) ? f.genres.filter((s) => s !== slug) : [...f.genres, slug],
    }));
  }

  return (
    <div className="mx-auto max-w-7xl px-5 pb-16 pt-10 md:px-8">
      <h1 className="text-3xl font-semibold tracking-brand text-silver-50">Catalog</h1>

      <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-silver-400" size={16} />
          <input
            value={filters.q}
            onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
            placeholder={t('catalog.search')}
            className="h-11 w-full rounded-md border border-ink-500 bg-ink-800 pl-10 pr-3 text-silver-50 outline-none focus:border-silver-300"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={filters.sort}
            onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value as SortKey }))}
            className="h-11 rounded-md border border-ink-500 bg-ink-800 px-3 text-sm text-silver-50 focus:border-silver-300"
          >
            {sortOptions.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-11 items-center gap-2 rounded-md border border-ink-500 bg-ink-800 px-4 text-sm text-silver-50 hover:bg-ink-700"
          >
            <SlidersHorizontal size={14} />
            {t('catalog.filters')}
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setFilters((f) => ({ ...f, category: c }))}
            className={cn(
              'rounded-full px-3 py-1 text-xs',
              filters.category === c
                ? 'bg-silver-50 text-ink-950'
                : 'bg-ink-800 text-silver-200 hover:bg-ink-700',
            )}
          >
            {c === '' ? 'All' : t(`category.${c}` as any)}
          </button>
        ))}
      </div>

      {open && (
        <div className="mt-4 rounded-md border border-ink-500 bg-ink-800 p-5">
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <div className="mb-2 text-xs uppercase tracking-wider text-silver-300">Genres</div>
              <div className="flex flex-wrap gap-2">
                {genres.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => toggleGenre(g.slug)}
                    className={cn(
                      'rounded-full px-2.5 py-1 text-[11px]',
                      filters.genres.includes(g.slug)
                        ? 'bg-silver-50 text-ink-950'
                        : 'bg-ink-700 text-silver-200 hover:bg-ink-600',
                    )}
                  >
                    {g.name}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="mb-2 text-xs uppercase tracking-wider text-silver-300">Year</div>
              <div className="flex items-center gap-2 text-sm text-silver-100">
                <input
                  type="number"
                  min={1920}
                  max={CURRENT_YEAR}
                  placeholder="From"
                  className="h-9 w-24 rounded-md border border-ink-500 bg-ink-700 px-2 text-sm"
                  value={filters.yearFrom ?? ''}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, yearFrom: e.target.value ? Number(e.target.value) : undefined }))
                  }
                />
                <span>—</span>
                <input
                  type="number"
                  min={1920}
                  max={CURRENT_YEAR}
                  placeholder="To"
                  className="h-9 w-24 rounded-md border border-ink-500 bg-ink-700 px-2 text-sm"
                  value={filters.yearTo ?? ''}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, yearTo: e.target.value ? Number(e.target.value) : undefined }))
                  }
                />
              </div>
            </div>
            <div>
              <div className="mb-2 text-xs uppercase tracking-wider text-silver-300">Min rating</div>
              <input
                type="range"
                min={0}
                max={10}
                step={1}
                value={filters.ratingFrom ?? 0}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    ratingFrom: Number(e.target.value) === 0 ? undefined : Number(e.target.value),
                  }))
                }
                className="w-full accent-silver-50"
              />
              <div className="text-xs text-silver-300">{filters.ratingFrom ?? 'Any'}+</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              setFilters({ q: '', category: '', genres: [], sort: 'newest' })
            }
            className="mt-4 inline-flex items-center gap-1 text-xs text-silver-300 hover:text-silver-100"
          >
            <X size={12} /> Reset filters
          </button>
        </div>
      )}

      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">
        {loading
          ? Array.from({ length: 18 }).map((_, i) => <Skeleton key={i} className="aspect-[2/3] w-full" />)
          : items.map((tt) => <TitleCard key={tt.id} title={tt} />)}
      </div>
      {!loading && items.length === 0 && (
        <p className="mt-12 text-center text-sm text-silver-300">{t('catalog.empty')}</p>
      )}
    </div>
  );
}
