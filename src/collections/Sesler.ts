import os from 'node:os'
import path from 'node:path'
import type { CollectionConfig } from 'payload'

import { adminRead, adminWrite } from '@/lib/access'
import { revalidateHooks } from '@/lib/cache/revalidate'

const staticDir = process.env.BLOB_READ_WRITE_TOKEN
  ? path.join(os.tmpdir(), 'mansurney-ses-blob-yerel-yok')
  : process.env.MEDIA_DIR || 'public/media'

export const Sesler: CollectionConfig = {
  slug: 'sesler',
  labels: { singular: 'Ses kaydı', plural: 'Ses kayıtları' },
  admin: { useAsTitle: 'filename' },
  access: { ...adminRead, ...adminWrite },
  hooks: {
    afterChange: [revalidateHooks('sesler').afterChange],
    afterDelete: [revalidateHooks('sesler').afterDelete],
  },
  upload: { staticDir, mimeTypes: ['audio/mpeg', 'audio/mp4', 'audio/ogg', 'audio/wav'] },
  fields: [{ name: 'baslik', label: 'Başlık', type: 'text' }],
}
