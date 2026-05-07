import type { MetadataRoute } from 'next';

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages = ['', '/catalog', '/subscriptions', '/auth/login', '/auth/register'];
  return staticPages.map((p) => ({ url: `${SITE}${p}`, lastModified: new Date(), priority: p === '' ? 1 : 0.7 }));
}
