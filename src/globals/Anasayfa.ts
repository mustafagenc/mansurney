import type { GlobalConfig } from 'payload'

import { adminRead, adminWrite } from '@/lib/access'
import { revalidateHooks } from '@/lib/cache/revalidate'

export const Anasayfa: GlobalConfig = {
  slug: 'anasayfa',
  label: 'Ana sayfa',
  access: { read: adminRead.read, update: adminWrite.update },
  hooks: { afterChange: [revalidateHooks('anasayfa').afterChange] },
  fields: [
    { name: 'metaBaslik', label: 'Sayfa arama başlığı (SEO)', type: 'text', required: true, localized: true },
    {
      name: 'hero',
      label: 'Giriş (Hero) bölümü',
      type: 'group',
      fields: [
        { name: 'ustBaslik', label: 'Üst etiket (eyebrow)', type: 'text', required: true, localized: true },
        {
          name: 'baslik',
          label: 'Ana başlık (<accent>...</accent> altın italik olur)',
          type: 'text',
          required: true,
          localized: true,
        },
        { name: 'altMetin', label: 'İtalik alt cümle', type: 'textarea', required: true, localized: true },
        { name: 'aciklama', label: 'Kısa açıklama (lead)', type: 'text', required: true, localized: true },
        { name: 'gorsel', label: 'Giriş görseli', type: 'upload', relationTo: 'media', required: true },
        { name: 'gorselAlt', label: 'Görsel alternatif metni', type: 'text', required: true, localized: true },
        { name: 'gorselAltyazi', label: 'Görsel altyazısı', type: 'text', required: true, localized: true },
        { name: 'galeriDugmesi', label: 'Galeri düğmesi metni', type: 'text', required: true, localized: true },
      ],
    },
    {
      name: 'beyitler',
      label: 'Beyitler (ilk beyit ana sayfa şeridinde gösterilir)',
      type: 'array',
      minRows: 1,
      fields: [
        { name: 'anahtar', label: 'Anahtar', type: 'text', required: true },
        { name: 'dize1', label: '1. dize', type: 'text', required: true, localized: true },
        { name: 'dize2', label: '2. dize', type: 'text', required: true, localized: true },
        { name: 'kaynak', label: 'Kaynak', type: 'text', required: true },
      ],
    },
    {
      name: 'tarihceTanitim',
      label: 'Tarihçe tanıtım bölümü (01)',
      type: 'group',
      fields: [
        { name: 'ustBaslik', label: 'Üst etiket', type: 'text', required: true, localized: true },
        { name: 'baslik', label: 'Başlık', type: 'text', required: true, localized: true },
        { name: 'metin', label: 'Açıklama', type: 'textarea', required: true, localized: true },
        { name: 'dugme', label: 'Bağlantı metni', type: 'text', required: true, localized: true },
        { name: 'gorsel', label: 'Görsel', type: 'upload', relationTo: 'media', required: true },
        { name: 'gorselAlt', label: 'Görsel alternatif metni', type: 'text', required: true, localized: true },
      ],
    },
    { name: 'rehberTumYazilar', label: 'Rehber bölümü: "Tüm yazılar" bağlantısı', type: 'text', required: true, localized: true },
    {
      name: 'akortlarTanitim',
      label: 'Akortlar koyu bölümü',
      type: 'group',
      fields: [
        { name: 'ustBaslik', label: 'Üst etiket', type: 'text', required: true, localized: true },
        { name: 'baslik', label: 'Başlık', type: 'text', required: true, localized: true },
        { name: 'dugme', label: 'Bağlantı metni', type: 'text', required: true, localized: true },
      ],
    },
    { name: 'galeriTumunuGor', label: 'Galeri bölümü: "Tüm galeriyi gör" bağlantısı', type: 'text', required: true, localized: true },
    {
      name: 'siparisCagri',
      label: 'Sipariş çağrı çerçevesi',
      type: 'group',
      fields: [
        { name: 'baslik', label: 'Başlık', type: 'text', required: true, localized: true },
        { name: 'metin', label: 'Açıklama', type: 'textarea', required: true, localized: true },
      ],
    },
  ],
}
