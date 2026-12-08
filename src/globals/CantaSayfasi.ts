import { HeadingFeature, LinkFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import type { GlobalConfig } from 'payload'

import { adminRead, adminWrite } from '@/lib/access'
import { revalidateHooks } from '@/lib/cache/revalidate'

export const cantaEditor = lexicalEditor({
  features: ({ defaultFeatures }) => [
    ...defaultFeatures.filter((f) => !['relationship', 'upload', 'heading', 'link'].includes(f.key)),
    HeadingFeature({ enabledHeadingSizes: ['h2', 'h3'] }),
    LinkFeature({ enabledCollections: ['rehber-yazilari', 'yasal-sayfalar'] }),
  ],
})

export const CantaSayfasi: GlobalConfig = {
  slug: 'canta-sayfasi',
  label: 'Ney çantası sayfası',
  access: { read: adminRead.read, update: adminWrite.update },
  hooks: { afterChange: [revalidateHooks('canta-sayfasi').afterChange] },
  fields: [
    { name: 'ustBaslik', label: 'Üst etiket (Aksesuar)', type: 'text', required: true, localized: true },
    { name: 'baslik', label: 'Başlık (Ney Çantası)', type: 'text', required: true, localized: true },
    { name: 'aciklama', label: 'Kısa açıklama (SEO ve giriş)', type: 'textarea', required: true, localized: true },
    { name: 'govde', label: 'Tanıtım metni', type: 'richText', required: true, localized: true, editor: cantaEditor },
    { name: 'modellerBaslik', label: 'Modeller başlığı', type: 'text', required: true, localized: true },
    { name: 'kapasiteBirim', label: 'Kapasite birimi (ör. ney / neys)', type: 'text', required: true, localized: true },
    { name: 'kapasiteTekil', label: '1 adet kapasite metni (ör. 1 ney)', type: 'text', required: true, localized: true },
    { name: 'takimEtiketi', label: 'Takım etiketi', type: 'text', required: true, localized: true },
    { name: 'aluminyumEtiketi', label: 'Alüminyum etiketi', type: 'text', required: true, localized: true },
    { name: 'ahsapEtiketi', label: 'Ahşap etiketi', type: 'text', required: true, localized: true },
    { name: 'fiyatSorun', label: 'Fiyat notu (Fiyat için iletişime geçin)', type: 'text', required: true, localized: true },
  ],
}
