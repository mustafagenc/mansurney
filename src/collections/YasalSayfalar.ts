import { HeadingFeature, LinkFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import type { CollectionConfig } from 'payload'

import { adminRead, adminWrite } from '@/lib/access'
import { revalidateHooks } from '@/lib/cache/revalidate'
import { uniqueLocalizedSlug } from '@/lib/slug'

export const yasalEditor = lexicalEditor({
  features: ({ defaultFeatures }) => [
    ...defaultFeatures.filter((f) => !['relationship', 'upload', 'heading', 'link'].includes(f.key)),
    HeadingFeature({ enabledHeadingSizes: ['h2', 'h3'] }),
    LinkFeature({ enabledCollections: ['yasal-sayfalar'] }),
  ],
})

export const YasalSayfalar: CollectionConfig = {
  slug: 'yasal-sayfalar',
  labels: { singular: 'Yasal metin', plural: 'Yasal metinler' },
  admin: { useAsTitle: 'baslik', defaultColumns: ['baslik', 'anahtar', 'guncellenmeTarihi'] },
  access: { ...adminRead, ...adminWrite },
  defaultSort: 'sira',
  hooks: {
    afterChange: [revalidateHooks('yasal-sayfalar').afterChange],
    afterDelete: [revalidateHooks('yasal-sayfalar').afterDelete],
  },
  fields: [
    {
      name: 'anahtar',
      label: 'Anahtar (kvkk, privacy)',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { position: 'sidebar' },
    },
    { name: 'baslik', label: 'Başlık', type: 'text', required: true, localized: true },
    {
      name: 'slug',
      label: 'Adres (slug)',
      type: 'text',
      required: true,
      localized: true,
      index: true,
      admin: { position: 'sidebar' },
      hooks: { beforeValidate: [uniqueLocalizedSlug('yasal-sayfalar')] },
    },
    { name: 'metaAciklama', label: 'Arama açıklaması (SEO)', type: 'textarea', required: true, localized: true },
    {
      name: 'guncellenmeTarihi',
      label: 'Son güncelleme tarihi',
      type: 'date',
      required: true,
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly' } },
    },
    { name: 'govde', label: 'Metin', type: 'richText', required: true, localized: true, editor: yasalEditor },
    { name: 'sira', label: 'Sıra', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
  ],
}
