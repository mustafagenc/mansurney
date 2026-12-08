import type { CollectionConfig } from 'payload'

import { adminRead, adminWrite } from '@/lib/access'
import { revalidateHooks } from '@/lib/cache/revalidate'

export const Galeri: CollectionConfig = {
  slug: 'galeri',
  labels: { singular: 'Galeri görseli', plural: 'Galeri' },
  admin: { useAsTitle: 'anahtar', defaultColumns: ['anahtar', 'kategori', 'anasayfadaGoster', 'sira'] },
  access: { ...adminRead, ...adminWrite },
  defaultSort: 'sira',
  hooks: {
    afterChange: [revalidateHooks('galeri').afterChange],
    afterDelete: [revalidateHooks('galeri').afterDelete],
  },
  fields: [
    { name: 'anahtar', label: 'Anahtar', type: 'text', required: true, unique: true, index: true },
    { name: 'gorsel', label: 'Görsel', type: 'upload', relationTo: 'media', required: true },
    {
      name: 'kategori',
      label: 'Kategori',
      type: 'select',
      required: true,
      index: true,
      options: [
        { label: 'Atölye', value: 'workshop' },
        { label: 'Neyler', value: 'neys' },
        { label: 'Çantalar', value: 'cases' },
      ],
    },
    { name: 'alt', label: 'Açıklama / alternatif metin', type: 'text', required: true, localized: true },
    { name: 'sira', label: 'Sıra', type: 'number', defaultValue: 0, index: true, admin: { position: 'sidebar' } },
    {
      name: 'anasayfadaGoster',
      label: 'Ana sayfa şeridinde göster',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'anasayfaSira',
      label: 'Ana sayfa sırası',
      type: 'number',
      admin: { position: 'sidebar', condition: (_, siblingData) => Boolean(siblingData?.anasayfadaGoster) },
    },
  ],
}
