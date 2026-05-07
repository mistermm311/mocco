'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Play, Info } from 'lucide-react';
import type { Title } from '@/lib/api';

export function Hero({ title }: { title: Title | undefined }) {
  if (!title) {
    return <div className="h-[64vh] min-h-[420px] w-full animate-pulse bg-ink-800" />;
  }
  return (
    <section className="relative min-h-[64vh] w-full overflow-hidden">
      {title.backdropUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={title.backdropUrl}
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/85 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-transparent" />
      <div className="relative mx-auto flex min-h-[64vh] max-w-7xl flex-col justify-end px-5 pb-16 pt-32 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-2xl"
        >
          <div className="text-xs uppercase tracking-brand text-silver-300">
            Featured · {title.category}
          </div>
          <h1 className="mt-3 text-4xl font-semibold leading-tight text-silver-50 md:text-5xl">
            {title.title}
          </h1>
          <p className="mt-4 line-clamp-3 text-base text-silver-200 md:text-lg">{title.description}</p>
          <div className="mt-3 flex items-center gap-4 text-sm text-silver-300">
            <span>★ {title.rating.toFixed(1)}</span>
            <span>{title.releaseYear}</span>
            {title.country && <span>{title.country}</span>}
            {title.ageRating && (
              <span className="rounded border border-silver-400/40 px-1.5 py-0.5 text-[11px]">{title.ageRating}</span>
            )}
          </div>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href={`/watch/${title.slug}`}
              className="inline-flex h-12 items-center gap-2 rounded-md bg-silver-50 px-6 text-sm font-semibold text-ink-950 hover:bg-silver-100"
            >
              <Play size={16} className="fill-ink-950" /> Watch now
            </Link>
            <Link
              href={`/title/${title.slug}`}
              className="inline-flex h-12 items-center gap-2 rounded-md border border-silver-400/40 px-6 text-sm font-medium text-silver-50 hover:bg-ink-700/60"
            >
              <Info size={16} /> More info
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
