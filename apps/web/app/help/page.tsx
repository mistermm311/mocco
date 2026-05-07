export default function HelpPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-12 md:px-8">
      <h1 className="text-3xl font-semibold text-silver-50">Help Center</h1>
      <p className="mt-3 text-sm text-silver-300">
        Need a hand? Check the FAQ below or reach out at <a className="underline" href="mailto:support@mocco.app">support@mocco.app</a>.
      </p>
      <div className="mt-8 space-y-5">
        <Faq q="How do I cancel my subscription?" a="Go to Account → Subscription and click Cancel subscription. Your access continues until the period ends." />
        <Faq q="Which devices are supported?" a="MOCCO works on any modern browser, iOS/Android browsers, and Smart TVs that support HLS." />
        <Faq q="Can I download titles?" a="Offline downloads are available on the Premium Family plan." />
        <Faq q="How do I reset my password?" a="Click ‘Forgot password?’ on the sign-in page and follow the email instructions." />
      </div>
    </div>
  );
}

function Faq({ q, a }: { q: string; a: string }) {
  return (
    <div className="rounded-md border border-ink-700 bg-ink-800 p-5">
      <div className="text-sm font-medium text-silver-50">{q}</div>
      <div className="mt-1 text-sm text-silver-300">{a}</div>
    </div>
  );
}
