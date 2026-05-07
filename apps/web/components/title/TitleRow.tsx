'use client';
import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { TitleCard } from './TitleCard';
import type { Title } from '@/lib/api';

export function TitleRow({ heading, items }: { heading: string; items: Title[] }) {
  const ref = useRef<HTMLDivElement | null>(null);

  function scroll(dir: 'left' | 'right') {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: (dir === 'left' ? -1 : 1) * el.clientWidth * 0.85, behavior: 'smooth' });
  }

  if (!items || items.length === 0) return null;

  return (
    <section className="relative">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-silver-50">{heading}</h2>
        <div className="hidden gap-2 md:flex">
          <button
            type="button"
            onClick={() => scroll('left')}
            className="rounded-md border border-ink-500 p-1.5 text-silver-200 hover:bg-ink-700"
            aria-label="Scroll left"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            onClick={() => scroll('right')}
            className="rounded-md border border-ink-500 p-1.5 text-silver-200 hover:bg-ink-700"
            aria-label="Scroll right"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
      <div ref={ref} className="scrollbar-hide flex snap-x gap-3 overflow-x-auto pb-2">
        {items.map((t) => (
          <div key={t.id} className="w-40 flex-none snap-start md:w-48 lg:w-52">
            <TitleCard title={t} />
          </div>
        ))}
      </div>
    </section>
  );
}
