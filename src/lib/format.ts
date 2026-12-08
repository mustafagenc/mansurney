import type { Locale } from '@/i18n/config'

/** `{anahtar}` yer tutucularını verilen değerlerle değiştirir. */
export function tpl(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => (k in vars ? String(vars[k]) : `{${k}}`))
}

const INTL_LOCALE: Record<Locale, string> = {
  tr: 'tr-TR',
  en: 'en-US',
  ar: 'ar',
}

/** Tarihi dilin uzun biçiminde yazar (ör. 14 Eylül 2026). */
export function formatLongDate(iso: string, locale: Locale): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], { dateStyle: 'long', timeZone: 'UTC' }).format(d)
}

const DAY_OFFSET: Record<string, number> = { Mo: 0, Tu: 1, We: 2, Th: 3, Fr: 4, Sa: 5, Su: 6 }

/** `Mo`…`Su` kodundan ilgili dildeki tam gün adını üretir (2024-01-01 Pazartesi referansıyla). */
export function formatWeekday(day: string, locale: Locale): string {
  const d = new Date(Date.UTC(2024, 0, 1 + (DAY_OFFSET[day] ?? 0), 12))
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], { weekday: 'long', timeZone: 'UTC' }).format(d)
}

export const telUrl = (phone: string) => `tel:${phone}`

export const whatsappUrl = (whatsapp: string, text?: string) =>
  `https://wa.me/${whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`

/** Sosyal profil URL'sinden görünen kullanıcı adı: `https://www.instagram.com/alpermansurney/` → `@alpermansurney`. */
export const socialHandle = (url: string): string => {
  try {
    return `@${new URL(url).pathname.split('/').filter(Boolean)[0] ?? ''}`
  } catch {
    return url
  }
}
