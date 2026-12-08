import type { Metadata } from 'next'

import { DEFAULT_LOCALE, LOCALES, type Locale } from '@/i18n/config'
import { getAnasayfa, getUi } from '@/lib/data'
import { asMedia, kanonikMediaUrl } from '@/lib/media'
import { siteUrl } from '@/lib/site'

export const mutlak = (yol: string): string => new URL(yol, siteUrl()).toString()

export function buildAlternates(locale: Locale, pathFor: (l: Locale) => string): Metadata['alternates'] {
  const languages = Object.fromEntries(LOCALES.map((l) => [l, pathFor(l)])) as Record<Locale, string>
  return {
    canonical: languages[locale],
    languages: {
      ...languages,
      'x-default': languages[DEFAULT_LOCALE],
    },
  }
}

export async function pageMetadata(args: {
  locale: Locale
  title: string
  description: string
  pathFor: (l: Locale) => string
  image?: unknown
}): Promise<Metadata> {
  const [ui, anasayfa] = await Promise.all([getUi(args.locale), getAnasayfa(args.locale)])
  const alternates = buildAlternates(args.locale, args.pathFor)
  const media = asMedia(args.image) ?? asMedia(anasayfa.hero?.gorsel)
  const imgUrl = kanonikMediaUrl(media)

  return {
    title: args.title,
    description: args.description,
    alternates,
    openGraph: {
      type: 'website',
      siteName: ui.siteAdi,
      locale: { tr: 'tr_TR', en: 'en_US', ar: 'ar_AR' }[args.locale],
      url: alternates?.canonical as string,
      title: args.title,
      description: args.description,
      ...(imgUrl
        ? {
            images: [
              {
                url: imgUrl,
                width: media?.width ?? 1200,
                height: media?.height ?? 900,
              },
            ],
          }
        : {}),
    },
  }
}
