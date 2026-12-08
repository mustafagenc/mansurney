import { HeadingFeature, LinkFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import type { GlobalConfig } from 'payload'

import { adminRead, adminWrite } from '@/lib/access'
import { revalidateHooks } from '@/lib/cache/revalidate'

export const atolyeEditor = lexicalEditor({
  features: ({ defaultFeatures }) => [
    ...defaultFeatures.filter((f) => !['relationship', 'upload', 'heading', 'link'].includes(f.key)),
    HeadingFeature({ enabledHeadingSizes: ['h2', 'h3'] }),
    LinkFeature({ enabledCollections: ['rehber-yazilari', 'yasal-sayfalar'] }),
  ],
})

export const AtolyeSayfasi: GlobalConfig = {
  slug: 'atolye-sayfasi',
  label: 'Atölye sayfası',
  access: { read: adminRead.read, update: adminWrite.update },
  hooks: { afterChange: [revalidateHooks('atolye-sayfasi').afterChange] },
  fields: [
    { name: 'ustBaslik', label: 'Üst etiket (eyebrow)', type: 'text', required: true, localized: true },
    { name: 'baslik', label: 'Başlık', type: 'text', required: true, localized: true },
    { name: 'aciklama', label: 'Kısa açıklama (SEO ve giriş)', type: 'textarea', required: true, localized: true },
    { name: 'govde', label: 'Metin gövdesi', type: 'richText', required: true, localized: true, editor: atolyeEditor },
    { name: 'disCepheGorsel', label: 'Dış cephe görseli', type: 'upload', relationTo: 'media', required: true },
    { name: 'disCepheAlt', label: 'Dış cephe alternatif metni', type: 'text', required: true, localized: true },
    { name: 'icMekanGorsel', label: 'İç mekân görseli', type: 'upload', relationTo: 'media', required: true },
    { name: 'icMekanAlt', label: 'İç mekân alternatif metni', type: 'text', required: true, localized: true },
    { name: 'ustaUnvani', label: 'Usta unvan etiketi (Ney yapım ustası)', type: 'text', required: true, localized: true },
  ],
}
