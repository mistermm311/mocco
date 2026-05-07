'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Play, Heart, Bookmark, Star } from 'lucide-react';
import { api, type Title } from '@/lib/api';
import { useAuth } from '@/lib/auth-store';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { TitleRow } from '@/components/title/TitleRow';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatDuration } from '@/lib/utils';

export default function TitleDetailPage() {
  const router = useRouter();
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const [title, setTitle] = useState<Title | null>(null);
  const [similar, setSimilar] = useState<Title[]>([]);
  const [status, setStatus] = useState<{ favorited: boolean; inWatchlist: boolean }>({
    favorited: false,
    inWatchlist: false,
  });
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(8);

  useEffect(() => {
    let mounted = true;
    api.get<Title>(`/catalog/titles/${slug}`).then((r) => mounted && setTitle(r.data));
    api.get<Title[]>(`/catalog/titles/${slug}/similar`).then((r) => mounted && setSimilar(r.data));
    return () => {
      mounted = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!user || !title) return;
    api.get(`/watch/status/${title.id}`).then((r) => setStatus(r.data));
  }, [user, title]);

  async function toggleFav() {
    if (!user || !title) return router.push('/auth/login');
    const r = await api.post('/watch/favorite/toggle', { titleId: title.id });
    setStatus((s) => ({ ...s, favorited: r.data.favorited }));
  }

  async function toggleList() {
    if (!user || !title) return router.push('/auth/login');
    const r = await api.post('/watch/watchlist/toggle', { titleId: title.id });
    setStatus((s) => ({ ...s, inWatchlist: r.data.inList }));
  }

  async function submitReview() {
    if (!user || !title) return router.push('/auth/login');
    if (reviewText.length < 3) return;
    await api.post('/reviews', { titleId: title.id, rating: reviewRating, text: reviewText });
    setReviewText('');
    const fresh = await api.get<Title>(`/catalog/titles/${slug}`);
    setTitle(fresh.data);
  }

  if (!title) {
    return (
      <div className="mx-auto max-w-7xl px-5 py-10 md:px-8">
        <Skeleton className="h-[50vh] w-full" />
        <Skeleton className="mt-8 h-8 w-1/2" />
      </div>
    );
  }

  return (
    <div>
      <section className="relative min-h-[60vh] overflow-hidden">
        {title.backdropUrl && (
          <img src={title.backdropUrl} alt="" className="absolute inset-0 h-full w-full object-cover" aria-hidden />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/85" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/70 to-transparent" />

        <div className="relative mx-auto flex max-w-7xl flex-col gap-8 px-5 pb-16 pt-32 md:flex-row md:px-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="hidden w-56 flex-none overflow-hidden rounded-md border border-ink-500 bg-ink-800 md:block"
          >
            {title.posterUrl && <img src={title.posterUrl} alt={title.title} className="h-full w-full object-cover" />}
          </motion.div>
          <div className="flex-1">
            <div className="text-xs uppercase tracking-brand text-silver-300">{title.category}</div>
            <h1 className="mt-2 text-4xl font-semibold text-silver-50 md:text-5xl">{title.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-silver-300">
              <span className="inline-flex items-center gap-1">
                <Star size={14} className="fill-silver-50 text-silver-50" />
                {title.rating.toFixed(1)}
              </span>
              <span>{title.releaseYear}</span>
              {title.country && <span>{title.country}</span>}
              {title.duration && <span>{formatDuration(title.duration)}</span>}
              {title.ageRating && (
                <span className="rounded border border-silver-400/40 px-1.5 py-0.5 text-[11px]">{title.ageRating}</span>
              )}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {title.genres?.map((g) => (
                <Badge key={g.genre.id} variant="outline">
                  {g.genre.name}
                </Badge>
              ))}
            </div>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-silver-200">{title.description}</p>
            {title.director && (
              <div className="mt-4 text-sm text-silver-300">
                <span className="text-silver-400">Director: </span>
                {title.director}
              </div>
            )}
            {title.cast && title.cast.length > 0 && (
              <div className="mt-1 text-sm text-silver-300">
                <span className="text-silver-400">Cast: </span>
                {title.cast.join(', ')}
              </div>
            )}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href={`/watch/${title.slug}`}
                className="inline-flex h-12 items-center gap-2 rounded-md bg-silver-50 px-6 text-sm font-semibold text-ink-950 hover:bg-silver-100"
              >
                <Play size={16} className="fill-ink-950" /> Watch now
              </Link>
              <Button variant="outline" onClick={toggleFav}>
                <Heart size={16} className={status.favorited ? 'fill-silver-50 text-silver-50' : ''} />
                {status.favorited ? 'Liked' : 'Like'}
              </Button>
              <Button variant="outline" onClick={toggleList}>
                <Bookmark size={16} className={status.inWatchlist ? 'fill-silver-50 text-silver-50' : ''} />
                {status.inWatchlist ? 'In watchlist' : 'Add to watchlist'}
              </Button>
            </div>
            {title.trailerUrl && (
              <a
                href={title.trailerUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-block text-sm text-silver-300 underline-offset-4 hover:underline"
              >
                Watch trailer
              </a>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-12 px-5 pb-16 md:px-8">
        {title.type === 'SERIES' && title.seasons && title.seasons.length > 0 && (
          <section>
            <h2 className="mb-3 text-lg font-semibold text-silver-50">Seasons</h2>
            <div className="space-y-6">
              {title.seasons.map((season) => (
                <div key={season.id} className="rounded-md border border-ink-700 bg-ink-800 p-5">
                  <div className="mb-3 text-sm font-medium text-silver-100">
                    Season {season.number} {season.name && `· ${season.name}`}
                  </div>
                  <ul className="grid gap-2">
                    {season.episodes.map((ep) => (
                      <li key={ep.id}>
                        <Link
                          href={`/watch/${title.slug}?episode=${ep.id}`}
                          className="flex items-center justify-between rounded-md border border-transparent px-3 py-2 transition hover:border-ink-500 hover:bg-ink-700/50"
                        >
                          <div>
                            <div className="text-sm font-medium text-silver-50">
                              {ep.number}. {ep.name}
                            </div>
                            {ep.description && (
                              <div className="mt-0.5 line-clamp-1 text-xs text-silver-400">{ep.description}</div>
                            )}
                          </div>
                          <div className="text-xs text-silver-400">{ep.duration ? formatDuration(ep.duration) : '—'}</div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        <section>
          <h2 className="mb-3 text-lg font-semibold text-silver-50">Reviews</h2>
          {user && (
            <div className="mb-6 rounded-md border border-ink-700 bg-ink-800 p-4">
              <div className="mb-2 flex items-center gap-2 text-xs text-silver-300">
                <span>Your rating:</span>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="accent-silver-50"
                />
                <span className="text-silver-50">{reviewRating}</span>
              </div>
              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Share your thoughts…"
                rows={3}
                className="w-full resize-none rounded-md border border-ink-500 bg-ink-700 p-3 text-sm text-silver-50 outline-none focus:border-silver-300"
              />
              <div className="mt-2 flex justify-end">
                <Button size="sm" onClick={submitReview} disabled={reviewText.length < 3}>
                  Post review
                </Button>
              </div>
            </div>
          )}
          {title.reviews && title.reviews.length > 0 ? (
            <div className="space-y-3">
              {title.reviews.map((r) => (
                <div key={r.id} className="rounded-md border border-ink-700 bg-ink-800 p-4">
                  <div className="mb-1 flex items-center gap-2 text-sm text-silver-100">
                    <span className="font-medium">{r.user.fullName ?? 'Anonymous'}</span>
                    <span className="rounded bg-ink-600 px-1.5 py-0.5 text-[10px]">★ {r.rating}</span>
                  </div>
                  <p className="text-sm text-silver-300">{r.text}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-silver-400">No reviews yet.</p>
          )}
        </section>

        {similar.length > 0 && <TitleRow heading="Similar titles" items={similar} />}
      </div>
    </div>
  );
}
