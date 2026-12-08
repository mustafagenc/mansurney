import type { CollectionConfig } from 'payload'

import { adminRead, adminWrite } from '@/lib/access'
import { revalidateHooks } from '@/lib/cache/revalidate'

export const Akortlar: CollectionConfig = {
  slug: 'akortlar',
  labels: { singular: 'Akort', plural: 'Akortlar' },
  admin: { useAsTitle: 'ad', defaultColumns: ['ad', 'anahtar', 'boyCm', 'sira'] },
  access: { ...adminRead, ...adminWrite },
  defaultSort: 'sira',
  hooks: {
    afterChange: [revalidateHooks('akortlar').afterChange],
    afterDelete: [revalidateHooks('akortlar').afterDelete],
  },
  fields: [
    {
      name: 'anahtar',
      label: 'Anahtar (ör. bolahenk, mansur)',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { description: 'Sipariş formu ?akort= parametresiyle eşleşir.' },
    },
    { name: 'ad', label: 'Akort adı', type: 'text', required: true },
    { name: 'boyCm', label: 'Yaklaşık boy (cm, boşsa "ustaya danışın" yazar)', type: 'number', min: 10, max: 150 },
    { name: 'ses', label: 'Ses örneği (isteğe bağlı MP3)', type: 'upload', relationTo: 'sesler' },
    { name: 'sira', label: 'Sıra', type: 'number', defaultValue: 0, index: true, admin: { position: 'sidebar' } },
  ],
}
