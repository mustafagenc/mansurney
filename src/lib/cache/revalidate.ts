import { revalidateTag } from 'next/cache'
import { after } from 'next/server'
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
  PayloadRequest,
} from 'payload'

import { LOCALES, localizedPath, rehberPath, yasalPath, type Locale, type PageKey } from '@/i18n/config'
import { siteUrl } from '@/lib/site'

import { TAGS_BY_SOURCE, type Tag } from './tags'

export const ALL_PAGES: PageKey[] = [
  'home',
  'ney-rehberi',
  'akortlar',
  'ney-cantasi',
  'atolye',
  'galeri',
  'basinda-biz',
  'siparis',
  'iletisim',
]

export const PAGES_BY_TAG: Record<Tag, PageKey[]> = {
  ayarlar: ALL_PAGES,
  ui: ALL_PAGES,
  media: ALL_PAGES,
  sesler: ['akortlar'],
  // Footer tüm sayfalarda rehber ve yasal bağlantılarını çizer; ayrıca rehber ana sayfada da yer alır.
  rehber: ALL_PAGES,
  yasal: ALL_PAGES,
  anasayfa: ['home'],
  akortlar: ['akortlar', 'siparis', 'home'],
  canta: ['ney-cantasi'],
  atolye: ['atolye'],
  galeri: ['galeri', 'home'],
  basin: ['basinda-biz'],
  sayfaMetinleri: ['home', 'ney-rehberi', 'akortlar', 'galeri', 'basinda-biz', 'siparis', 'iletisim'],
}

/** `/llms.txt` içindeki verilerin etiketleri. */
export const LLMS_TAGS: Tag[] = ['ayarlar', 'ui', 'anasayfa', 'rehber', 'akortlar', 'canta', 'atolye']

/** `/llms-full.txt` içindeki verilerin etiketleri. */
export const LLMS_FULL_TAGS: Tag[] = [...LLMS_TAGS, 'basin', 'galeri', 'media', 'sayfaMetinleri']

/** `/ajan.json` (WebMCP araçları) içindeki verilerin etiketleri. */
export const AJAN_TAGS: Tag[] = ['ayarlar', 'rehber', 'akortlar', 'canta', 'atolye', 'media']

/** `/sitemap.xml` içindeki verilerin etiketleri. */
export const SITEMAP_TAGS: Tag[] = ['rehber', 'yasal', 'media', 'atolye', 'galeri']

/** Her rehber detay sayfasının (`/ney-rehberi/[slug]`) kullandığı etiketler. */
export const REHBER_DETAIL_TAGS: Tag[] = ['ayarlar', 'ui', 'sayfaMetinleri', 'media', 'rehber', 'yasal']

/** Her yasal metin detay sayfasının (`/yasal/[slug]`) kullandığı etiketler. */
export const YASAL_DETAIL_TAGS: Tag[] = ['ayarlar', 'ui', 'sayfaMetinleri', 'rehber', 'yasal']

export function rendersRehberDetail(source: string): boolean {
  return (TAGS_BY_SOURCE[source] ?? []).some((t) => REHBER_DETAIL_TAGS.includes(t))
}

export function rendersYasalDetail(source: string): boolean {
  return (TAGS_BY_SOURCE[source] ?? []).some((t) => YASAL_DETAIL_TAGS.includes(t))
}

export function pathsForTags(tags: Tag[]): string[] {
  const paths = new Set<string>()
  for (const tag of tags) {
    for (const page of PAGES_BY_TAG[tag]) {
      for (const locale of LOCALES) paths.add(localizedPath(page, locale))
    }
  }
  return [...paths]
}

export type LocalizedSlugEntry = { locale: Locale; slug: string }

function extractDocSlugEntries(doc?: { slug?: unknown } | null, reqLocale?: unknown): LocalizedSlugEntry[] {
  if (!doc?.slug) return []
  if (typeof doc.slug === 'string' && doc.slug) {
    const l: Locale = reqLocale === 'en' || reqLocale === 'ar' ? reqLocale : 'tr'
    return [{ locale: l, slug: doc.slug }]
  }
  if (typeof doc.slug === 'object') {
    const entries: LocalizedSlugEntry[] = []
    for (const l of LOCALES) {
      const s = (doc.slug as Record<string, unknown>)[l]
      if (typeof s === 'string' && s) entries.push({ locale: l, slug: s })
    }
    return entries
  }
  return []
}

export function pathsForChange(
  source: string,
  doc?: { slug?: unknown } | null,
  previousDoc?: { slug?: unknown } | null,
  rehberEntries: LocalizedSlugEntry[] = [],
  yasalEntries: LocalizedSlugEntry[] = [],
  reqLocale?: unknown,
): string[] {
  const tags = TAGS_BY_SOURCE[source] ?? []
  const paths = new Set(pathsForTags(tags))

  if (tags.some((t) => SITEMAP_TAGS.includes(t))) paths.add('/sitemap.xml')
  if (tags.some((t) => LLMS_TAGS.includes(t))) paths.add('/llms.txt')
  if (tags.some((t) => LLMS_FULL_TAGS.includes(t))) paths.add('/llms-full.txt')
  if (tags.some((t) => AJAN_TAGS.includes(t))) paths.add('/ajan.json')

  const rList = [...rehberEntries]
  if (source === 'rehber-yazilari') {
    rList.push(...extractDocSlugEntries(doc, reqLocale), ...extractDocSlugEntries(previousDoc, reqLocale))
  }
  for (const { locale, slug } of rList) paths.add(rehberPath(slug, locale))

  const yList = [...yasalEntries]
  if (source === 'yasal-sayfalar') {
    yList.push(...extractDocSlugEntries(doc, reqLocale), ...extractDocSlugEntries(previousDoc, reqLocale))
  }
  for (const { locale, slug } of yList) paths.add(yasalPath(slug, locale))

  return [...paths]
}

async function allLocalizedSlugs(
  req: PayloadRequest | undefined,
  collection: 'rehber-yazilari' | 'yasal-sayfalar',
  onlyPublished: boolean,
): Promise<LocalizedSlugEntry[]> {
  if (!req?.payload?.collections?.[collection]) return []
  try {
    const res = await req.payload.find({
      collection,
      where: onlyPublished ? { yayinda: { equals: true } } : undefined,
      select: { slug: true },
      locale: 'all' as never,
      depth: 0,
      pagination: false,
      limit: 1000,
      req,
    })
    const entries: LocalizedSlugEntry[] = []
    for (const d of res.docs) {
      entries.push(...extractDocSlugEntries(d as { slug?: unknown }))
    }
    return entries
  } catch {
    return []
  }
}

async function invalidate(
  source: string,
  req: PayloadRequest | undefined,
  doc?: { slug?: unknown } | null,
  previousDoc?: { slug?: unknown } | null,
): Promise<void> {
  const tags = TAGS_BY_SOURCE[source] ?? []
  for (const tag of tags) {
    try {
      revalidateTag(tag, { expire: 0 })
    } catch {
      // Next istek bağlamı dışında (betikler, testler) geçersiz kılınacak önbellek yok.
    }
  }

  const rehberEntries = rendersRehberDetail(source) ? await allLocalizedSlugs(req, 'rehber-yazilari', true) : []
  const yasalEntries = rendersYasalDetail(source) ? await allLocalizedSlugs(req, 'yasal-sayfalar', false) : []
  const paths = pathsForChange(source, doc, previousDoc, rehberEntries, yasalEntries, req?.locale)
  if (paths.length === 0) return

  const warm = () => warmUp(paths)
  try {
    after(warm)
  } catch {
    setTimeout(warm, 250)
  }
}

function warmUp(paths: string[]): void {
  console.log(`[yenile] ${paths.join(',')}`)

  const base = siteUrl()
  for (const path of paths) {
    try {
      fetch(new URL(path, base).toString()).catch(() => {})
    } catch {
      // ignore
    }
  }
}

export function revalidateHooks(source: string): {
  afterChange: CollectionAfterChangeHook & GlobalAfterChangeHook
  afterDelete: CollectionAfterDeleteHook
} {
  return {
    afterChange: async ({ doc, previousDoc, context, req }) => {
      if (!context?.disableRevalidate) await invalidate(source, req, doc, previousDoc)
      return doc
    },
    afterDelete: async ({ doc, context, req }) => {
      if (!context?.disableRevalidate) await invalidate(source, req, doc)
      return doc
    },
  }
}
