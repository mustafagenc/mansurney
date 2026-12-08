import type { CollectionConfig } from 'payload'

import { adminRead, adminWrite } from '@/lib/access'
import { revalidateHooks } from '@/lib/cache/revalidate'

export const CantaModelleri: CollectionConfig = {
  slug: 'canta-modelleri',
  labels: { singular: 'Çanta modeli', plural: 'Ney çantası modelleri' },
  admin: { useAsTitle: 'anahtar', defaultColumns: ['anahtar', 'kapasiteTipi', 'malzeme', 'sira'] },
  access: { ...adminRead, ...adminWrite },
  defaultSort: 'sira',
  hooks: {
    afterChange: [revalidateHooks('canta-modelleri').afterChange],
    afterDelete: [revalidateHooks('canta-modelleri').afterDelete],
  },
  fields: [
    { name: 'anahtar', label: 'Model anahtarı', type: 'text', required: true, unique: true, index: true },
    {
      name: 'kapasiteTipi',
      label: 'Kapasite türü',
      type: 'select',
      required: true,
      defaultValue: 'sayi',
      options: [
        { label: 'Belirli ney sayısı', value: 'sayi' },
        { label: 'Takım çanta', value: 'takim' },
      ],
    },
    {
      name: 'kapasiteSayisi',
      label: 'Ney kapasitesi (sayı ise)',
      type: 'number',
      min: 1,
      admin: { condition: (_, siblingData) => siblingData?.kapasiteTipi === 'sayi' },
    },
    {
      name: 'malzeme',
      label: 'Malzeme',
      type: 'select',
      required: true,
      defaultValue: 'aluminium',
      options: [
        { label: 'Alüminyum', value: 'aluminium' },
        { label: 'Ahşap', value: 'wood' },
      ],
    },
    {
      name: 'olculerCm',
      label: 'Ölçüler (cm, boş bırakılırsa gösterilmez)',
      type: 'group',
      fields: [
        { name: 'uzunluk', label: 'Uzunluk (cm)', type: 'number' },
        { name: 'genislik', label: 'Genişlik (cm)', type: 'number' },
        { name: 'yukseklik', label: 'Yükseklik (cm)', type: 'number' },
      ],
    },
    { name: 'gorsel', label: 'Model görseli (isteğe bağlı)', type: 'upload', relationTo: 'media' },
    { name: 'sira', label: 'Sıra', type: 'number', defaultValue: 0, index: true, admin: { position: 'sidebar' } },
  ],
}
