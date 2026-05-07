'use client';
import Link from 'next/link';

export default function GlobalError({
  error: _error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-5 py-20 text-center">
      <h1 className="text-3xl font-semibold tracking-brand text-silver-50">Something went wrong</h1>
      <p className="mt-3 text-sm text-silver-300">
        We hit a snag. Please try again, or head back to the catalog.
      </p>
      <div className="mt-8 flex gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-md bg-silver-50 px-5 py-2 text-sm font-medium text-ink-950 hover:bg-silver-100"
        >
          Try again
        </button>
        <Link
          href="/"
          className="rounded-md border border-silver-400/40 px-5 py-2 text-sm font-medium text-silver-100 hover:bg-ink-700"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}
