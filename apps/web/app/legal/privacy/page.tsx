export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-12 md:px-8">
      <h1 className="text-3xl font-semibold text-silver-50">Privacy Policy</h1>
      <p className="mt-3 text-sm text-silver-300">
        Your privacy is important. This page explains what data MOCCO collects and how it’s used.
      </p>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-silver-200">
        <p>We store your email, hashed password, watch history, favorites, watchlist, and payment metadata for billing purposes.</p>
        <p>We never sell personal data. Payment processing is delegated to Stripe.</p>
        <p>You can request data deletion at any time from your account settings or by emailing privacy@mocco.app.</p>
      </div>
    </div>
  );
}
