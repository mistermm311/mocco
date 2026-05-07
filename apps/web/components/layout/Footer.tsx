import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-ink-700 bg-ink-950 py-12">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 md:grid-cols-4 md:px-8">
        <div>
          <div className="text-lg font-semibold tracking-brand text-silver-50">MOCCO</div>
          <p className="mt-3 text-sm text-silver-300">Premium streaming. Movies, series, originals.</p>
        </div>
        <div>
          <div className="mb-3 text-xs font-medium uppercase tracking-wider text-silver-400">Browse</div>
          <ul className="space-y-2 text-sm text-silver-200">
            <li>
              <Link href="/catalog" className="hover:text-silver-50">
                Catalog
              </Link>
            </li>
            <li>
              <Link href="/subscriptions" className="hover:text-silver-50">
                Subscriptions
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <div className="mb-3 text-xs font-medium uppercase tracking-wider text-silver-400">Support</div>
          <ul className="space-y-2 text-sm text-silver-200">
            <li>
              <Link href="/help" className="hover:text-silver-50">
                Help Center
              </Link>
            </li>
            <li>
              <Link href="/legal/terms" className="hover:text-silver-50">
                Terms
              </Link>
            </li>
            <li>
              <Link href="/legal/privacy" className="hover:text-silver-50">
                Privacy
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <div className="mb-3 text-xs font-medium uppercase tracking-wider text-silver-400">Account</div>
          <ul className="space-y-2 text-sm text-silver-200">
            <li>
              <Link href="/auth/login" className="hover:text-silver-50">
                Sign in
              </Link>
            </li>
            <li>
              <Link href="/account" className="hover:text-silver-50">
                Profile
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="mx-auto mt-12 max-w-7xl px-5 text-xs text-silver-400 md:px-8">
        © {new Date().getFullYear()} MOCCO. Built with care.
      </div>
    </footer>
  );
}
