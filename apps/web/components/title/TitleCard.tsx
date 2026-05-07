'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import type { Title } from '@/lib/api';

export function TitleCard({ title }: { title: Title }) {
  return (
    <Link href={`/title/${title.slug}`} className="group block">
      <motion.div
        whileHover={{ y: -4 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        className="overflow-hidden rounded-md border border-ink-700 bg-ink-800"
      >
        <div className="relative aspect-[2/3] w-full overflow-hidden bg-ink-700">
          {title.posterUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={title.posterUrl}
              alt={title.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-silver-400">{title.title}</div>
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/80 via-transparent to-transparent" />
          {title.rating > 0 && (
            <div className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-ink-950/70 px-2 py-1 text-[10px] font-medium text-silver-100 backdrop-blur">
              <Star size={11} className="fill-silver-100 text-silver-100" />
              {title.rating.toFixed(1)}
            </div>
          )}
          {title.type === 'SERIES' && (
            <div className="absolute right-2 top-2 rounded-full bg-silver-50/95 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-ink-950">
              series
            </div>
          )}
        </div>
        <div className="px-3 py-2">
          <div className="truncate text-sm font-medium text-silver-50">{title.title}</div>
          <div className="text-[11px] text-silver-400">
            {title.releaseYear} · {title.country ?? '—'}
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
