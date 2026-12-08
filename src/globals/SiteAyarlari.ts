import type { GlobalConfig } from 'payload'

import { adminRead, adminWrite } from '@/lib/access'
import { revalidateHooks } from '@/lib/cache/revalidate'

const GUN_SECENEKLERI = [
  { label: 'Pazartesi (Mo)', value: 'Mo' },
  { label: 'Salı (Tu)', value: 'Tu' },
  { label: 'Çarşamba (We)', value: 'We' },
  { label: 'Perşembe (Th)', value: 'Th' },
  { label: 'Cuma (Fr)', value: 'Fr' },
  { label: 'Cumartesi (Sa)', value: 'Sa' },
  { label: 'Pazar (Su)', value: 'Su' },
]

export const SiteAyarlari: GlobalConfig = {
  slug: 'site-ayarlari',
  label: 'Site ayarları',
  access: { read: adminRead.read, update: adminWrite.update },
  hooks: { afterChange: [revalidateHooks('site-ayarlari').afterChange] },
  fields: [
    { name: 'isletmeAdi', label: 'İşletme adı', type: 'text', required: true, defaultValue: 'Mansur Ney' },
    { name: 'telefon', label: 'Telefon (tel: biçimi, ör. +905325930436)', type: 'text', required: true },
    { name: 'gorunenTelefon', label: 'Görünen telefon (ör. 0 532 593 04 36)', type: 'text', required: true },
    { name: 'whatsapp', label: 'WhatsApp numarası (rakamlarla, ör. 905325930436)', type: 'text', required: true },
    { name: 'eposta', label: 'Görünür e-posta', type: 'text', required: true },
    { name: 'formHedefEposta', label: 'Sipariş ve iletişim formu hedef e-postası', type: 'text' },
    {
      name: 'adres',
      label: 'Adres',
      type: 'group',
      fields: [
        { name: 'sokak', label: 'Sokak / Çarşı / No', type: 'text', required: true },
        { name: 'ilce', label: 'İlçe', type: 'text', required: true },
        { name: 'il', label: 'İl', type: 'text', required: true },
        { name: 'postaKodu', label: 'Posta kodu (isteğe bağlı)', type: 'text' },
        { name: 'ulke', label: 'Ülke kodu', type: 'text', defaultValue: 'TR', required: true },
      ],
    },
    {
      name: 'konum',
      label: 'Harita koordinatları (isteğe bağlı)',
      type: 'group',
      fields: [
        { name: 'lat', label: 'Enlem (lat)', type: 'number' },
        { name: 'lng', label: 'Boylam (lng)', type: 'number' },
      ],
    },
    {
      name: 'calismaSaatleri',
      label: 'Çalışma saatleri',
      type: 'array',
      fields: [
        { name: 'gunler', label: 'Günler', type: 'select', hasMany: true, required: true, options: GUN_SECENEKLERI },
        { name: 'acilis', label: 'Açılış (SS:DD)', type: 'text', required: true },
        { name: 'kapanis', label: 'Kapanış (SS:DD)', type: 'text', required: true },
      ],
    },
    {
      name: 'sosyal',
      label: 'Sosyal medya bağlantıları',
      type: 'group',
      fields: [
        { name: 'instagram', label: 'Instagram URL', type: 'text' },
        { name: 'youtube', label: 'YouTube URL', type: 'text' },
        { name: 'facebook', label: 'Facebook URL', type: 'text' },
      ],
    },
    { name: 'kurulusYili', label: 'Kuruluş yılı', type: 'number', defaultValue: 2003, required: true },
    {
      name: 'usta',
      label: 'Usta bilgisi',
      type: 'group',
      fields: [
        { name: 'ad', label: 'Ustanın adı', type: 'text', required: true },
        {
          name: 'onay',
          label: 'Atölye sayfasında adını göster',
          type: 'checkbox',
          defaultValue: false,
          admin: { description: 'Açık olduğunda Atölye sayfasının altında ustanın adı gösterilir.' },
        },
      ],
    },
    {
      name: 'gaOlcumKimligi',
      label: 'Google Analytics ölçüm kimliği (isteğe bağlı)',
      type: 'text',
      admin: { description: 'G-XXXXXXXXXX biçiminde. Yalnızca canlı ortamda yüklenir.' },
      validate: (v: unknown) =>
        !v || (typeof v === 'string' && /^G-[A-Z0-9]{4,}$/.test(v)) || 'G-XXXXXXXXXX biçiminde olmalı',
    },
  ],
}
