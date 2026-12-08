export const LOCALES = ['tr', 'en', 'ar'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'tr'

export const dir = (l: Locale): 'ltr' | 'rtl' => (l === 'ar' ? 'rtl' : 'ltr')
export const isRtl = (l: Locale): boolean => l === 'ar'
export const isLocale = (s: string): s is Locale => (LOCALES as readonly string[]).includes(s)

export type PageKey =
  | 'home'
  | 'ney-rehberi'
  | 'akortlar'
  | 'ney-cantasi'
  | 'atolye'
  | 'galeri'
  | 'basinda-biz'
  | 'siparis'
  | 'iletisim'

export const ROUTES: Record<PageKey, Record<Locale, string>> = {
  home: { tr: '', en: '', ar: '' },
  'ney-rehberi': { tr: 'ney-rehberi', en: 'ney-guide', ar: 'dalil-al-nay' },
  akortlar: { tr: 'akortlar', en: 'tunings', ar: 'al-dawzan' },
  'ney-cantasi': { tr: 'ney-cantasi', en: 'ney-case', ar: 'haqibat-al-nay' },
  atolye: { tr: 'atolye', en: 'workshop', ar: 'al-warsha' },
  galeri: { tr: 'galeri', en: 'gallery', ar: 'maarad' },
  'basinda-biz': { tr: 'basinda-biz', en: 'press', ar: 'al-sahafa' },
  siparis: { tr: 'siparis', en: 'order', ar: 'talab' },
  iletisim: { tr: 'iletisim', en: 'contact', ar: 'ittisal' },
}

export const DETAIL_PREFIXES = {
  rehber: { tr: 'ney-rehberi', en: 'ney-guide', ar: 'dalil-al-nay' },
  yasal: { tr: 'yasal', en: 'legal', ar: 'qanuni' },
} as const

export type DetailKey = keyof typeof DETAIL_PREFIXES

const SLUG_RE = /^[a-z0-9-]+$/

const keyFor = (segment: string, l: Locale): PageKey | null =>
  (Object.keys(ROUTES) as PageKey[]).find((k) => ROUTES[k][l] === segment) ?? null

/** Bir statik sayfanın belirli dildeki kanonik açık URL yolu (varsayılan dilde önek yok). */
export function localizedPath(key: PageKey, l: Locale): string {
  const seg = ROUTES[key][l]
  const prefix = l === DEFAULT_LOCALE ? '' : `/${l}`
  return `${prefix}/${seg}`.replace(/\/$/, '') || '/'
}

/** Ney Rehberi detay yazısının açık URL yolu. */
export function rehberPath(slug: string, l: Locale): string {
  const prefix = l === DEFAULT_LOCALE ? '' : `/${l}`
  return `${prefix}/${DETAIL_PREFIXES.rehber[l]}/${slug}`
}

/** Yasal metin sayfasının açık URL yolu. */
export function yasalPath(slug: string, l: Locale): string {
  const prefix = l === DEFAULT_LOCALE ? '' : `/${l}`
  return `${prefix}/${DETAIL_PREFIXES.yasal[l]}/${slug}`
}

export type Resolved =
  | { locale: Locale; key: PageKey }
  | { locale: Locale; key: DetailKey; slug: string }
  | { redirect: string }

function match(segments: string[], l: Locale, prefixed: boolean): Resolved | null {
  const joined = segments.join('/')
  const key = keyFor(joined, l)
  const detailKey: DetailKey | null =
    segments.length === 2 && segments[1] !== undefined && SLUG_RE.test(segments[1])
      ? segments[0] === DETAIL_PREFIXES.rehber[l]
        ? 'rehber'
        : segments[0] === DETAIL_PREFIXES.yasal[l]
          ? 'yasal'
          : null
      : null
  const slug = detailKey ? segments[1]! : null
  if (!key && !detailKey) return null
  if (prefixed && l === DEFAULT_LOCALE) {
    return {
      redirect: key
        ? localizedPath(key, l)
        : detailKey === 'rehber'
          ? rehberPath(slug!, l)
          : yasalPath(slug!, l),
    }
  }
  return key ? { locale: l, key } : { locale: l, key: detailKey!, slug: slug! }
}

/** Açık bir pathname'i çözümler: sayfa, kanonik yönlendirme ya da null (404). */
export function resolvePath(pathname: string): Resolved | null {
  const parts = pathname.split('/').filter(Boolean)
  const first = parts[0]
  if (first && isLocale(first)) return match(parts.slice(1), first, true)
  return match(parts, DEFAULT_LOCALE, false)
}

/** Çözümlenmiş sayfanın iç (rewrite hedefi) rotası. */
export function internalPath(r: { locale: Locale; key: PageKey | DetailKey; slug?: string }): string {
  if (r.key === 'rehber') return `/${r.locale}/ney-rehberi/${r.slug}`
  if (r.key === 'yasal') return `/${r.locale}/yasal/${r.slug}`
  if (r.key === 'home') return `/${r.locale}`
  return `/${r.locale}/${r.key}`
}
