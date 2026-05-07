import { cn } from '@/lib/utils';

export function Badge({
  children,
  variant = 'default',
  className,
}: {
  children: React.ReactNode;
  variant?: 'default' | 'accent' | 'outline';
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider',
        variant === 'default' && 'bg-ink-600 text-silver-100',
        variant === 'accent' && 'bg-silver-100 text-ink-900',
        variant === 'outline' && 'border border-silver-400/30 text-silver-200',
        className,
      )}
    >
      {children}
    </span>
  );
}
