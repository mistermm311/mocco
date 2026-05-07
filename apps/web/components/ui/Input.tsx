'use client';
import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, ...rest }, ref) => {
    return (
      <label className="flex flex-col gap-1.5">
        {label && <span className="text-xs font-medium uppercase tracking-wider text-silver-300">{label}</span>}
        <input
          ref={ref}
          {...rest}
          className={cn(
            'h-11 w-full rounded-md border border-ink-500 bg-ink-800 px-3 text-silver-50 outline-none transition',
            'placeholder:text-silver-400/60',
            'focus:border-silver-300 focus:bg-ink-700',
            error && 'border-red-500',
            className,
          )}
        />
        {error && <span className="text-xs text-red-400">{error}</span>}
      </label>
    );
  },
);
Input.displayName = 'Input';
