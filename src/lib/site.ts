/**
 * Kanonik açık site kökü (sonda eğik çizgi olmadan). Sunucu tarafında (ısıtma, sitemap, robots, JSON-LD)
 * kullanılır. Vercel üzerinde SITE_URL boşsa yayın/önizleme alan adına kendiliğinden düşer.
 */
export const siteUrl = (): string => {
  const env = process.env
  const url =
    env.SITE_URL ||
    env.NEXT_PUBLIC_SITE_URL ||
    (env.VERCEL_ENV === 'production' && env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`
      : '') ||
    (env.VERCEL_URL ? `https://${env.VERCEL_URL}` : '') ||
    'http://localhost:3000'
  return url.replace(/\/$/, '')
}
