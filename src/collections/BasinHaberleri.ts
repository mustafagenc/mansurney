import type { CollectionConfig } from 'payload'

import { adminRead, adminWrite } from '@/lib/access'
import { revalidateHooks } from '@/lib/cache/revalidate'

export const BasinHaberleri: CollectionConfig = {
  slug: 'basin-haberleri',
  labels: { singular: 'Basın haberi', plural: 'Basında biz' },
  admin: { useAsTitle: 'baslik', defaultColumns: ['baslik', 'yayinOrgani', 'tarih', 'medyaTipi'] },
  access: { ...adminRead, ...adminWrite },
  defaultSort: '-tarih',
  hooks: {
    afterChange: [revalidateHooks('basin-haberleri').afterChange],
    afterDelete: [revalidateHooks('basin-haberleri').afterDelete],
  },
  fields: [
    { name: 'anahtar', label: 'Anahtar', type: 'text', required: true, unique: true, index: true, admin: { position: 'sidebar' } },
    { name: 'baslik', label: 'Başlık', type: 'text', required: true, localized: true },
    { name: 'aciklama', label: 'Kısa açıklama', type: 'textarea', localized: true },
    { name: 'yayinOrgani', label: 'Yayın organı', type: 'text', required: true },
    {
      name: 'tarih',
      label: 'Yayın tarihi',
      type: 'date',
      required: true,
      index: true,
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly' } },
    },
    { name: 'haberUrl', label: 'Haberin bağlantısı', type: 'text', required: true },
    {
      name: 'medyaTipi',
      label: 'Görsel / video türü',
      type: 'select',
      required: true,
      defaultValue: 'gorsel',
      options: [
        { label: 'Fotoğraf', value: 'gorsel' },
        { label: 'YouTube videosu', value: 'youtube' },
        { label: 'Yok', value: 'yok' },
      ],
    },
    {
      name: 'gorsel',
      label: 'Haber fotoğrafı',
      type: 'upload',
      relationTo: 'media',
      admin: { condition: (_, siblingData) => siblingData?.medyaTipi === 'gorsel' },
    },
    {
      name: 'gorselAlt',
      label: 'Fotoğraf alternatif metni',
      type: 'text',
      localized: true,
      admin: { condition: (_, siblingData) => siblingData?.medyaTipi === 'gorsel' },
    },
    {
      name: 'youtubeVideoId',
      label: 'YouTube video kimliği (watch?v=<ID>)',
      type: 'text',
      admin: { condition: (_, siblingData) => siblingData?.medyaTipi === 'youtube' },
    },
    {
      name: 'youtubePoster',
      label: 'YouTube kapak fotoğrafı (isteğe bağlı)',
      type: 'upload',
      relationTo: 'media',
      admin: { condition: (_, siblingData) => siblingData?.medyaTipi === 'youtube' },
    },
  ],
}
