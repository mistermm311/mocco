import { cn } from '@/lib/utils';

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton rounded-md', className)} />;
}

export function PosterSkeleton() {
  return <Skeleton className="aspect-[2/3] w-full" />;
}

export function RowSkeleton() {
  return (
    <div className="flex gap-3 overflow-hidden">
      {Array.from({ length: 7 }).map((_, i) => (
        <PosterSkeleton key={i} />
      ))}
    </div>
  );
}
