import os from 'node:os'
import path from 'node:path'
import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'
import sharp from 'sharp'

import { adminRead, adminWrite } from '@/lib/access'
import { revalidateHooks } from '@/lib/cache/revalidate'

/**
 * Yerel dosyaların klasörü. Blob açıkken dosyalar yerelde tutulmaz; Payload yine de aynı adda yerel dosya
 * varsa adı `-1`, `-2`… diye değiştirir. Seed çalışırken adlar korunsun diye Blob açıkken boş geçici klasör kullanılır.
 */
const staticDir = process.env.BLOB_READ_WRITE_TOKEN
  ? path.join(os.tmpdir(), 'mansurney-blob-yerel-yok')
  : process.env.MEDIA_DIR || 'public/media'

const blurHook: CollectionBeforeChangeHook = async ({ data, req }) => {
  const buf = req.file?.data
  if (Buffer.isBuffer(buf) && buf.length > 0) {
    try {
      const tiny = await sharp(buf).resize(16).webp({ quality: 35 }).toBuffer()
      data.blurDataURL = `data:image/webp;base64,${tiny.toString('base64')}`
    } catch {
      // SVG veya işlenemeyen formatta blur üretilmez.
    }
  }
  return data
}

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Görsel', plural: 'Görseller' },
  admin: { useAsTitle: 'filename' },
  access: { ...adminRead, ...adminWrite },
  hooks: {
    beforeChange: [blurHook],
    afterChange: [revalidateHooks('media').afterChange],
    afterDelete: [revalidateHooks('media').afterDelete],
  },
  upload: { staticDir, mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'] },
  fields: [
    { name: 'alt', label: 'Alternatif metin', type: 'text', localized: true },
    { name: 'blurDataURL', label: 'Bulanık önizleme', type: 'text', admin: { readOnly: true, hidden: true } },
  ],
}
