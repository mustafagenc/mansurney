import {
  BlocksFeature,
  HeadingFeature,
  LinkFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import type { CollectionConfig } from 'payload'

import { FigureBlock } from '@/blocks/FigureBlock'
import { adminRead, adminWrite } from '@/lib/access'
import { revalidateHooks } from '@/lib/cache/revalidate'
import { uniqueLocalizedSlug } from '@/lib/slug'

export const rehberEditor = lexicalEditor({
  features: ({ defaultFeatures }) => [
    ...defaultFeatures.filter((f) => !['relationship', 'upload', 'heading', 'link'].includes(f.key)),
    HeadingFeature({ enabledHeadingSizes: ['h2', 'h3'] }),
    LinkFeature({ enabledCollections: ['rehber-yazilari', 'yasal-sayfalar'] }),
    BlocksFeature({ blocks: [FigureBlock] }),
  ],
})

export const RehberYazilari: CollectionConfig = {
  slug: 'rehber-yazilari',
  labels: { singular: 'Rehber yazısı', plural: 'Ney rehberi yazıları' },
  admin: { useAsTitle: 'baslik', defaultColumns: ['baslik', 'anahtar', 'sira', 'yayinda'] },
  access: { ...adminRead, ...adminWrite },
  defaultSort: 'sira',
  hooks: {
    afterChange: [revalidateHooks('rehber-yazilari').afterChange],
    afterDelete: [revalidateHooks('rehber-yazilari').afterDelete],
  },
  fields: [
    {
      name: 'anahtar',
      label: 'Anahtar (ör. history, making)',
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
      admin: { position: 'sidebar', description: 'Dile göre URL parçası (ör. tarihce / history / tarikh).' },
      hooks: { beforeValidate: [uniqueLocalizedSlug('rehber-yazilari')] },
    },
    { name: 'aciklama', label: 'Kısa açıklama (SEO ve giriş)', type: 'textarea', required: true, localized: true },
    { name: 'kapak', label: 'Kapak görseli', type: 'upload', relationTo: 'media', required: true },
    { name: 'kapakAlt', label: 'Kapak alternatif metni', type: 'text', required: true, localized: true },
    {
      name: 'guncellenmeTarihi',
      label: 'Güncellenme tarihi',
      type: 'date',
      required: true,
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly' } },
    },
    { name: 'govde', label: 'Gövde', type: 'richText', required: true, localized: true, editor: rehberEditor },
    {
      name: 'sss',
      label: 'Sık sorulan sorular',
      type: 'array',
      localized: true,
      fields: [
        { name: 'soru', label: 'Soru', type: 'text', required: true },
        { name: 'cevap', label: 'Cevap', type: 'textarea', required: true },
      ],
    },
    { name: 'sira', label: 'Sıra', type: 'number', defaultValue: 0, index: true, admin: { position: 'sidebar' } },
    {
      name: 'yayinda',
      label: 'Yayında',
      type: 'checkbox',
      defaultValue: true,
      index: true,
      admin: { position: 'sidebar' },
    },
  ],
}
