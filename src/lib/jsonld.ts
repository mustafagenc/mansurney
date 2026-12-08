import type { Article, BreadcrumbList, DayOfWeek, FAQPage, MusicStore, WithContext } from 'schema-dts'

import { localizedPath, type Locale } from '@/i18n/config'
import { asMedia, kanonikMediaUrl } from '@/lib/media'
import { siteUrl } from '@/lib/site'
import type { SiteAyarlari } from '@/payload-types'

const abs = (path: string) => new URL(path, siteUrl()).toString()

const dayNames: Record<string, DayOfWeek> = {
  Mo: 'https://schema.org/Monday',
  Tu: 'https://schema.org/Tuesday',
  We: 'https://schema.org/Wednesday',
  Th: 'https://schema.org/Thursday',
  Fr: 'https://schema.org/Friday',
  Sa: 'https://schema.org/Saturday',
  Su: 'https://schema.org/Sunday',
}

export const breadcrumbLd = (items: { name: string; path: string }[]): WithContext<BreadcrumbList> => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })),
})

export const articleLd = (a: {
  title: string
  description: string
  path: string
  image: string | null
  updated: string
  inLanguage: string
  publisherName?: string
}): WithContext<Article> => ({
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: a.title,
  description: a.description,
  ...(a.image ? { image: abs(a.image) } : {}),
  dateModified: a.updated.slice(0, 10),
  inLanguage: a.inLanguage,
  mainEntityOfPage: abs(a.path),
  publisher: { '@type': 'Organization', name: a.publisherName ?? 'Mansur Ney', url: siteUrl() },
})

export const faqLd = (faq: Array<{ soru: string; cevap: string }>): WithContext<FAQPage> => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faq.map((f) => ({
    '@type': 'Question',
    name: f.soru,
    acceptedAnswer: { '@type': 'Answer', text: f.cevap },
  })),
})

export const localBusinessLd = (
  locale: Locale,
  description: string,
  ayarlar: SiteAyarlari,
  heroGorsel?: unknown,
): WithContext<MusicStore> => {
  const base = siteUrl()
  const img = kanonikMediaUrl(asMedia(heroGorsel))
  const sameAs = [ayarlar.sosyal?.instagram, ayarlar.sosyal?.youtube, ayarlar.sosyal?.facebook].filter(
    (u): u is string => typeof u === 'string' && u.trim().length > 0,
  )
  const hasGeo =
    typeof ayarlar.konum?.lat === 'number' &&
    typeof ayarlar.konum?.lng === 'number' &&
    Number.isFinite(ayarlar.konum.lat) &&
    Number.isFinite(ayarlar.konum.lng)

  return {
    '@context': 'https://schema.org',
    '@type': 'MusicStore',
    '@id': `${base}/#business`,
    name: ayarlar.isletmeAdi,
    description,
    url: abs(localizedPath('home', locale)),
    telephone: ayarlar.telefon,
    email: ayarlar.eposta,
    foundingDate: String(ayarlar.kurulusYili),
    ...(img ? { image: abs(img) } : {}),
    address: {
      '@type': 'PostalAddress',
      streetAddress: ayarlar.adres.sokak,
      addressLocality: ayarlar.adres.ilce,
      addressRegion: ayarlar.adres.il,
      ...(ayarlar.adres.postaKodu ? { postalCode: ayarlar.adres.postaKodu } : {}),
      addressCountry: ayarlar.adres.ulke || 'TR',
    },
    ...(hasGeo
      ? {
          geo: {
            '@type': 'GeoCoordinates',
            latitude: ayarlar.konum!.lat!,
            longitude: ayarlar.konum!.lng!,
          },
        }
      : {}),
    openingHoursSpecification: (ayarlar.calismaSaatleri ?? []).map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: (h.gunler ?? []).map((d) => dayNames[d] ?? 'https://schema.org/Monday'),
      opens: h.acilis,
      closes: h.kapanis,
    })),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  }
}
