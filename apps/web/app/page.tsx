'use client';
import { useEffect, useState } from 'react';
import { Hero } from '@/components/title/Hero';
import { TitleRow } from '@/components/title/TitleRow';
import { api, type Title } from '@/lib/api';
import { useAuth } from '@/lib/auth-store';
import { useT } from '@/lib/i18n';
import { RowSkeleton } from '@/components/ui/Skeleton';

interface HomeData {
  featured: Title[];
  trending: Title[];
  newReleases: Title[];
  topRated: Title[];
  movies: Title[];
  series: Title[];
  animation: Title[];
  anime: Title[];
  documentary: Title[];
  continueWatching: Array<{
    title: Title;
    positionSec: number;
    durationSec: number;
    episode?: { id: string; name: string; number: number } | null;
  }>;
  recommended: Title[];
}

export default function HomePage() {
  const t = useT();
  const { user } = useAuth();
  const [data, setData] = useState<HomeData | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const [featured, trending, newReleases, topRated, movies, series, animation, anime, documentary] = await Promise.all([
        api.get<Title[]>('/catalog/featured'),
        api.get<Title[]>('/catalog/trending'),
        api.get<Title[]>('/catalog/new'),
        api.get<Title[]>('/catalog/top-rated'),
        api.get<Title[]>('/catalog/category/MOVIE'),
        api.get<Title[]>('/catalog/category/SERIES'),
        api.get<Title[]>('/catalog/category/ANIMATION'),
        api.get<Title[]>('/catalog/category/ANIME'),
        api.get<Title[]>('/catalog/category/DOCUMENTARY'),
      ]);

      let continueWatching: HomeData['continueWatching'] = [];
      let recommended: Title[] = [];
      if (user) {
        try {
          const [c, r] = await Promise.all([
            api.get('/watch/continue'),
            api.get<Title[]>('/recommendations'),
          ]);
          continueWatching = c.data;
          recommended = r.data;
        } catch {
          // ignore
        }
      }

      if (!mounted) return;
      setData({
        featured: featured.data,
        trending: trending.data,
        newReleases: newReleases.data,
        topRated: topRated.data,
        movies: movies.data,
        series: series.data,
        animation: animation.data,
        anime: anime.data,
        documentary: documentary.data,
        continueWatching,
        recommended,
      });
    })().catch(() => {
      if (mounted) setData((d) => d ?? ({} as HomeData));
    });
    return () => {
      mounted = false;
    };
  }, [user]);

  const featured = data?.featured?.[0];

  return (
    <div>
      <Hero title={featured} />

      <div className="mx-auto mt-10 max-w-7xl space-y-10 px-5 pb-16 md:px-8">
        {data?.continueWatching && data.continueWatching.length > 0 && (
          <TitleRow
            heading={t('home.section.continue')}
            items={data.continueWatching.map((c) => c.title)}
          />
        )}
        {data ? <TitleRow heading={t('home.section.trending')} items={data.trending} /> : <RowSkeleton />}
        {data?.recommended && data.recommended.length > 0 && (
          <TitleRow heading={t('home.section.recommended')} items={data.recommended} />
        )}
        {data ? <TitleRow heading={t('home.section.new')} items={data.newReleases} /> : null}
        {data ? <TitleRow heading={t('home.section.top')} items={data.topRated} /> : null}
        {data ? <TitleRow heading={t('category.MOVIE')} items={data.movies} /> : null}
        {data ? <TitleRow heading={t('category.SERIES')} items={data.series} /> : null}
        {data && data.animation.length > 0 ? <TitleRow heading={t('category.ANIMATION')} items={data.animation} /> : null}
        {data && data.anime.length > 0 ? <TitleRow heading={t('category.ANIME')} items={data.anime} /> : null}
        {data && data.documentary.length > 0 ? <TitleRow heading={t('category.DOCUMENTARY')} items={data.documentary} /> : null}
      </div>
    </div>
  );
}
