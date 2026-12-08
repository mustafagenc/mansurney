import type { Media, Sesler } from '@/payload-types'

export const asMedia = (v: unknown): Media | null =>
  v && typeof v === 'object' && 'id' in v && ('filename' in v || 'url' in v) ? (v as Media) : null

export const asSes = (v: unknown): Sesler | null =>
  v && typeof v === 'object' && 'id' in v && ('filename' in v || 'url' in v) ? (v as Sesler) : null

/**
 * Bir medya veya ses kaydının herkese açık URL'si: Blob açıksa Blob adresi, değilse yerel `/media/<dosya>`.
 * `/api/media/file/*` oturum açma gerektirdiği ve veritabanını uyandırdığı için hiçbir zaman kullanılmaz.
 */
export function mediaUrl(m: Pick<Media, 'filename' | 'url'> | null | undefined): string | null {
  if (!m) return null
  if (m.url && /^https?:\/\//.test(m.url)) return m.url
  return m.filename ? `/media/${encodeURIComponent(m.filename)}` : null
}

/** Blob adresini kendi alan adımızdaki kanonik `/media/<dosya>` yoluna çevirir (sitemap, OG ve JSON-LD için). */
export function kanonikGorselYolu(src: string): string {
  const m = /^https:\/\/[^/]+\.public\.blob\.vercel-storage\.com\/(.+)$/.exec(src)
  return m ? `/media/${m[1]}` : src
}

/** Medya kaydının kanonik kendi-alan-adı yolu (`/media/<dosya>`). */
export function kanonikMediaUrl(m: Pick<Media, 'filename' | 'url'> | null | undefined): string | null {
  if (!m) return null
  if (m.filename) return `/media/${encodeURIComponent(m.filename)}`
  const u = mediaUrl(m)
  return u ? kanonikGorselYolu(u) : null
}

export type ImageDataLike = {
  src: string
  width: number
  height: number
  blurDataURL?: string
}

/** `next/image` için genişlik, yükseklik ve bulanık önizleme bilgisini hazırlar. */
export function toImageData(v: unknown): ImageDataLike | null {
  const m = asMedia(v)
  if (!m) return null
  const src = mediaUrl(m)
  if (!src) return null
  return {
    src,
    width: m.width ?? 1200,
    height: m.height ?? 900,
    blurDataURL: m.blurDataURL ?? undefined,
  }
}
