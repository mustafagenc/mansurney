import { unstable_cache } from 'next/cache'
import { getPayload, type Payload } from 'payload'

import { LOCALES, type Locale } from '@/i18n/config'
import config from '@/payload.config'

import type { Tag } from './cache/tags'

const opts = (locale: Locale, depth: number = 1) => ({ locale, fallbackLocale: 'tr' as const, depth })

const plain = <T>(v: T): T => JSON.parse(JSON.stringify(v))

/**
 * Önbellek anahtarına deploy'un commit'i eklenir: her deploy taze veriyle başlar;
 * panelden yapılan kayıtlar ise etiketlerle (`revalidateTag`) anında yenilenir.
 */
const SURUM = process.env.VERCEL_GIT_COMMIT_SHA || process.env.VERCEL_DEPLOYMENT_ID || 'yerel'

const cached = <A extends unknown[], R>(name: string, tags: Tag[], fn: (...args: A) => Promise<R>) =>
  Object.assign(
    unstable_cache(async (...args: A) => plain(await fn(...args)), [name, SURUM], { tags }),
    { tags },
  )

// ── Globaller ──

export const getSiteAyarlari = cached('site-ayarlari', ['ayarlar'], async (locale: Locale) => {
  const payload = await getPayload({ config })
  return payload.findGlobal({ slug: 'site-ayarlari', ...opts(locale, 0) })
})

export const getUi = cached('ui-metinleri', ['ui'], async (locale: Locale) => {
  const payload = await getPayload({ config })
  return payload.findGlobal({ slug: 'ui-metinleri', ...opts(locale, 0) })
})

export const getSayfaMetinleri = cached('sayfa-metinleri', ['sayfaMetinleri'], async (locale: Locale) => {
  const payload = await getPayload({ config })
  return payload.findGlobal({ slug: 'sayfa-metinleri', ...opts(locale, 0) })
})

export const getAnasayfa = cached('anasayfa', ['anasayfa', 'media'], async (locale: Locale) => {
  const payload = await getPayload({ config })
  return payload.findGlobal({ slug: 'anasayfa', ...opts(locale, 1) })
})

export const getAtolyeSayfasi = cached('atolye-sayfasi', ['atolye', 'media'], async (locale: Locale) => {
  const payload = await getPayload({ config })
  return payload.findGlobal({ slug: 'atolye-sayfasi', ...opts(locale, 2) })
})

export const getCantaSayfasi = cached('canta-sayfasi', ['canta'], async (locale: Locale) => {
  const payload = await getPayload({ config })
  return payload.findGlobal({ slug: 'canta-sayfasi', ...opts(locale, 1) })
})

// ── Koleksiyonlar ──

const YAYINDA = { yayinda: { equals: true } } as const

export async function findRehberYazilari(payload: Payload, locale: Locale) {
  const res = await payload.find({
    collection: 'rehber-yazilari',
    where: YAYINDA,
    sort: 'sira',
    limit: 1000,
    pagination: false,
    select: { govde: false },
    ...opts(locale, 1),
  })
  return res.docs
}

export async function findRehberYazisi(payload: Payload, slug: string, locale: Locale) {
  const res = await payload.find({
    collection: 'rehber-yazilari',
    where: { and: [YAYINDA, { slug: { equals: slug } }] },
    limit: 1,
    pagination: false,
    ...opts(locale, 2),
  })
  return res.docs[0] ?? null
}

/** Tüm yayındaki rehber yazıları (gövdeleriyle birlikte — `/llms-full.txt` için). */
export async function findRehberYazilariTam(payload: Payload, locale: Locale) {
  const res = await payload.find({
    collection: 'rehber-yazilari',
    where: YAYINDA,
    sort: 'sira',
    limit: 1000,
    pagination: false,
    ...opts(locale, 2),
  })
  return res.docs
}

export type SlugMap = Record<string, Record<Locale, string>>

function buildSlugMap(docs: Array<{ anahtar?: string | null; slug?: unknown }>): SlugMap {
  const out: SlugMap = {}
  for (const d of docs) {
    if (!d.anahtar || !d.slug || typeof d.slug !== 'object') continue
    const rec = d.slug as Record<string, unknown>
    const tr = typeof rec.tr === 'string' ? rec.tr : ''
    const en = typeof rec.en === 'string' ? rec.en : tr
    const ar = typeof rec.ar === 'string' ? rec.ar : tr
    if (tr) out[d.anahtar] = { tr, en, ar }
  }
  return out
}

export async function findRehberSlugHaritasi(payload: Payload): Promise<SlugMap> {
  const res = await payload.find({
    collection: 'rehber-yazilari',
    where: YAYINDA,
    sort: 'sira',
    select: { anahtar: true, slug: true },
    locale: 'all' as never,
    depth: 0,
    limit: 1000,
    pagination: false,
  })
  return buildSlugMap(res.docs as Array<{ anahtar?: string | null; slug?: unknown }>)
}

export const getRehberYazilari = cached('rehber-yazilari', ['rehber', 'media'], async (locale: Locale) =>
  findRehberYazilari(await getPayload({ config }), locale),
)

export const getRehberYazisi = cached('rehber-yazisi', ['rehber', 'media'], async (slug: string, locale: Locale) =>
  findRehberYazisi(await getPayload({ config }), slug, locale),
)

export const getRehberYazilariTam = cached('rehber-yazilari-tam', ['rehber', 'media'], async (locale: Locale) =>
  findRehberYazilariTam(await getPayload({ config }), locale),
)

export const getRehberSlugHaritasi = cached('rehber-slug-haritasi', ['rehber'], async () =>
  findRehberSlugHaritasi(await getPayload({ config })),
)

/** Alt bilgideki rehber bağlantıları (yalnızca başlık, slug ve anahtar). */
export const getRehberBaglantilari = cached('rehber-baglantilari', ['rehber'], async (locale: Locale) => {
  const payload = await getPayload({ config })
  const res = await payload.find({
    collection: 'rehber-yazilari',
    where: YAYINDA,
    sort: 'sira',
    select: { anahtar: true, baslik: true, slug: true },
    limit: 1000,
    pagination: false,
    ...opts(locale, 0),
  })
  return res.docs
})

export const getAkortlar = cached('akortlar', ['akortlar', 'sesler'], async () => {
  const payload = await getPayload({ config })
  const res = await payload.find({
    collection: 'akortlar',
    sort: 'sira',
    limit: 1000,
    pagination: false,
    depth: 1,
  })
  return res.docs
})

export const getCantaModelleri = cached('canta-modelleri', ['canta', 'media'], async (locale: Locale) => {
  const payload = await getPayload({ config })
  const res = await payload.find({
    collection: 'canta-modelleri',
    sort: 'sira',
    limit: 1000,
    pagination: false,
    ...opts(locale, 1),
  })
  return res.docs
})

export const getGaleri = cached('galeri', ['galeri', 'media'], async (locale: Locale) => {
  const payload = await getPayload({ config })
  const res = await payload.find({
    collection: 'galeri',
    sort: 'sira',
    limit: 1000,
    pagination: false,
    ...opts(locale, 1),
  })
  return res.docs
})

export const getAnasayfaGalerisi = cached('anasayfa-galerisi', ['galeri', 'media'], async (locale: Locale) => {
  const payload = await getPayload({ config })
  const res = await payload.find({
    collection: 'galeri',
    where: { anasayfadaGoster: { equals: true } },
    sort: 'anasayfaSira',
    limit: 100,
    pagination: false,
    ...opts(locale, 1),
  })
  return res.docs
})

export const getBasinHaberleri = cached('basin-haberleri', ['basin', 'media'], async (locale: Locale) => {
  const payload = await getPayload({ config })
  const res = await payload.find({
    collection: 'basin-haberleri',
    sort: '-tarih',
    limit: 1000,
    pagination: false,
    ...opts(locale, 1),
  })
  return res.docs
})

export async function findYasalSayfa(payload: Payload, slug: string, locale: Locale) {
  const res = await payload.find({
    collection: 'yasal-sayfalar',
    where: { slug: { equals: slug } },
    limit: 1,
    pagination: false,
    ...opts(locale, 1),
  })
  return res.docs[0] ?? null
}

export async function findYasalSlugHaritasi(payload: Payload): Promise<SlugMap> {
  const res = await payload.find({
    collection: 'yasal-sayfalar',
    sort: 'sira',
    select: { anahtar: true, slug: true },
    locale: 'all' as never,
    depth: 0,
    limit: 100,
    pagination: false,
  })
  return buildSlugMap(res.docs as Array<{ anahtar?: string | null; slug?: unknown }>)
}

export const getYasalSayfa = cached('yasal-sayfa', ['yasal'], async (slug: string, locale: Locale) =>
  findYasalSayfa(await getPayload({ config }), slug, locale),
)

export const getYasalSlugHaritasi = cached('yasal-slug-haritasi', ['yasal'], async () =>
  findYasalSlugHaritasi(await getPayload({ config })),
)

/** Tüm diller için generateStaticParams yardımcıları. */
export async function tumRehberParametreleri(): Promise<Array<{ locale: Locale; slug: string }>> {
  const map = await getRehberSlugHaritasi()
  return LOCALES.flatMap((locale) =>
    Object.values(map)
      .map((s) => s[locale])
      .filter(Boolean)
      .map((slug) => ({ locale, slug })),
  )
}

export async function tumYasalParametreleri(): Promise<Array<{ locale: Locale; slug: string }>> {
  const map = await getYasalSlugHaritasi()
  return LOCALES.flatMap((locale) =>
    Object.values(map)
      .map((s) => s[locale])
      .filter(Boolean)
      .map((slug) => ({ locale, slug })),
  )
}
