import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-5 py-20 text-center">
      <h1 className="text-3xl font-semibold tracking-brand text-silver-50">404</h1>
      <p className="mt-2 text-silver-200">This page is missing.</p>
      <Link
        href="/"
        className="mt-8 rounded-md bg-silver-50 px-5 py-2 text-sm font-medium text-ink-950 hover:bg-silver-100"
      >
        Back to home
      </Link>
    </div>
  );
}
