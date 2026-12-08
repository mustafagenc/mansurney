import type { MetadataRoute } from 'next';

const site = process.env.SITE_URL ?? 'https://mansurney.com';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/' }],
    sitemap: `${site}/sitemap.xml`,
    host: site,
  };
}
