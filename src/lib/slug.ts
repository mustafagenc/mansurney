import type { FieldHook } from 'payload'

const MAP: Record<string, string> = {
  ş: 's', Ş: 's', ğ: 'g', Ğ: 'g', ı: 'i', İ: 'i', I: 'i', ö: 'o', Ö: 'o',
  ü: 'u', Ü: 'u', ç: 'c', Ç: 'c', â: 'a', Â: 'a', î: 'i', Î: 'i', û: 'u', Û: 'u',
}

export function slugify(s: string): string {
  return s
    .replace(/[ŞşĞğıİIÖöÜüÇçÂâÎîÛû]/g, (c) => MAP[c] ?? c)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’‘`´ʼʿʾ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/**
 * Yerelleştirilmiş `slug` alanı boş bırakıldığında aktif dildeki `baslik` alanından
 * (Arapçada başlık Latin harfi üretmezse `anahtar` alanından) benzersiz slug üretir.
 */
export const uniqueLocalizedSlug =
  (collection: 'rehber-yazilari' | 'yasal-sayfalar'): FieldHook =>
  async ({ value, data, originalDoc, req }) => {
    const locale = (req.locale === 'en' || req.locale === 'ar' ? req.locale : 'tr') as 'tr' | 'en' | 'ar'
    let base = typeof value === 'string' && value.trim() ? slugify(value) : ''

    if (!base) {
      const rawBaslik = data?.baslik
      const title =
        typeof rawBaslik === 'string'
          ? rawBaslik
          : rawBaslik && typeof rawBaslik === 'object' && typeof (rawBaslik as Record<string, unknown>)[locale] === 'string'
            ? ((rawBaslik as Record<string, string>)[locale] ?? '')
            : ''
      base = slugify(title)
    }
    if (!base) {
      const anahtar = typeof data?.anahtar === 'string' ? data.anahtar : typeof originalDoc?.anahtar === 'string' ? originalDoc.anahtar : ''
      base = slugify(anahtar)
    }
    if (!base) return value

    const id = originalDoc?.id
    let candidate = base
    for (let n = 2; ; n++) {
      const { totalDocs } = await req.payload.count({
        collection,
        locale,
        req,
        where: id
          ? { and: [{ slug: { equals: candidate } }, { id: { not_equals: id } }] }
          : { slug: { equals: candidate } },
      })
      if (totalDocs === 0) return candidate
      candidate = `${base}-${n}`
    }
  }
