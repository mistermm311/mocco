'use client';
import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { api, type Title } from '@/lib/api';
import { useAuth } from '@/lib/auth-store';
import { HlsPlayer } from '@/components/player/HlsPlayer';

interface StreamSource {
  type: 'MOVIE' | 'SERIES';
  titleId: string;
  episodeId: string | null;
  hlsUrl: string | null;
  durationSec: number;
  introStart?: number | null;
  introEnd?: number | null;
}

interface Subscription {
  id: string;
  plan: { includesMovies: boolean; includesSeries: boolean; name: string };
}

const SAMPLE_HLS = 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8';

export default function WatchPage() {
  const { slug } = useParams<{ slug: string }>();
  const params = useSearchParams();
  const router = useRouter();
  const { user, loading } = useAuth();
  const [title, setTitle] = useState<Title | null>(null);
  const [stream, setStream] = useState<StreamSource | null>(null);
  const [sub, setSub] = useState<Subscription | null>(null);
  const [history, setHistory] = useState<{ positionSec: number; durationSec: number } | null>(null);

  const episodeId = params.get('episode') ?? undefined;

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.push(`/auth/login?next=${encodeURIComponent(`/watch/${slug}${episodeId ? `?episode=${episodeId}` : ''}`)}`);
    }
  }, [user, loading, router, slug, episodeId]);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      api.get<Title>(`/catalog/titles/${slug}`),
      api.get<StreamSource>(`/catalog/titles/${slug}/stream`, { params: episodeId ? { episodeId } : {} }),
      user ? api.get('/subscriptions/me') : Promise.resolve({ data: null }),
    ]).then(([t, s, sb]) => {
      if (!mounted) return;
      setTitle(t.data);
      setStream(s.data);
      setSub(sb.data);
    });
    return () => {
      mounted = false;
    };
  }, [slug, episodeId, user]);

  useEffect(() => {
    if (!user || !stream) return;
    let mounted = true;
    if (stream.episodeId) {
      api.post('/series/episode-progress', { episodeIds: [stream.episodeId] }).then((r) => {
        if (!mounted) return;
        const item = r.data?.[0];
        if (item) setHistory({ positionSec: item.positionSec, durationSec: item.durationSec });
      });
    } else {
      api.get('/watch/history').then((r) => {
        if (!mounted) return;
        const found = r.data?.items?.find((h: { titleId: string }) => h.titleId === stream.titleId);
        if (found) setHistory({ positionSec: found.positionSec, durationSec: found.durationSec });
      });
    }
    return () => {
      mounted = false;
    };
  }, [user, stream]);

  const allowed = useMemo(() => {
    if (!sub || !title) return false;
    if (title.type === 'MOVIE') return sub.plan.includesMovies;
    return sub.plan.includesSeries;
  }, [sub, title]);

  function reportProgress(positionSec: number, durationSec: number) {
    if (!stream || !user) return;
    api
      .post('/watch/progress', {
        titleId: stream.titleId,
        episodeId: stream.episodeId ?? undefined,
        positionSec,
        durationSec,
      })
      .catch(() => {});
  }

  function nextEpisode() {
    if (!title || !stream?.episodeId || !title.seasons) return;
    const all = title.seasons.flatMap((s) => s.episodes);
    const idx = all.findIndex((e) => e.id === stream.episodeId);
    const next = all[idx + 1];
    if (next) router.push(`/watch/${slug}?episode=${next.id}`);
  }

  if (!user) return null;

  if (!title || !stream) {
    return (
      <div className="player-bg flex min-h-[80vh] items-center justify-center">
        <div className="text-sm text-silver-300">Loading…</div>
      </div>
    );
  }

  if (!allowed) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-5 py-20 text-center">
        <h2 className="text-2xl font-semibold text-silver-50">Subscription required</h2>
        <p className="mt-2 text-sm text-silver-300">
          Your current plan doesn’t include {title.type === 'MOVIE' ? 'movies' : 'series'}. Upgrade to keep watching.
        </p>
        <Link
          href="/subscriptions"
          className="mt-6 rounded-md bg-silver-50 px-5 py-2 text-sm font-medium text-ink-950 hover:bg-silver-100"
        >
          See plans
        </Link>
      </div>
    );
  }

  return (
    <div className="player-bg min-h-screen">
      <div className="mx-auto max-w-6xl px-5 py-6 md:px-8">
        <Link
          href={`/title/${slug}`}
          className="mb-4 inline-flex items-center gap-1 text-sm text-silver-300 hover:text-silver-50"
        >
          <ChevronLeft size={16} /> Back
        </Link>
      </div>
      <div className="mx-auto max-w-6xl">
        <HlsPlayer
          src={stream.hlsUrl || SAMPLE_HLS}
          poster={title.backdropUrl ?? undefined}
          title={title.title}
          initialPosition={history?.positionSec}
          introStart={stream.introStart}
          introEnd={stream.introEnd}
          onProgress={reportProgress}
          onNextEpisode={stream.type === 'SERIES' ? nextEpisode : undefined}
          onEnded={stream.type === 'SERIES' ? nextEpisode : undefined}
        />
      </div>
      <div className="mx-auto max-w-6xl px-5 py-8 md:px-8">
        <h1 className="text-2xl font-semibold text-silver-50">{title.title}</h1>
        <p className="mt-2 text-sm text-silver-300">{title.description}</p>
      </div>
    </div>
  );
}
