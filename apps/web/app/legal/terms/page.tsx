export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-12 md:px-8">
      <h1 className="text-3xl font-semibold text-silver-50">Terms of Service</h1>
      <p className="mt-3 text-sm text-silver-300">
        These Terms of Service govern your use of MOCCO. By creating an account you agree to abide by them.
      </p>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-silver-200">
        <p>1. <strong>Account.</strong> You are responsible for keeping your credentials confidential.</p>
        <p>2. <strong>Subscription.</strong> Plans renew automatically until cancelled.</p>
        <p>3. <strong>Content.</strong> All titles are provided by their respective rights holders.</p>
        <p>4. <strong>Use.</strong> You agree not to share, redistribute, or scrape content from MOCCO.</p>
      </div>
    </div>
  );
}
