import type { GlobalConfig } from 'payload'

import { adminRead, adminWrite } from '@/lib/access'
import { revalidateHooks } from '@/lib/cache/revalidate'

const LABELS = {
  // Meta
  siteAdi: 'Site adı (Mansur Ney)',
  altBaslik: 'Alt başlık (Ney Atölyesi)',
  varsayilanAciklama: 'Varsayılan arama açıklaması (SEO)',
  // Common
  devaminiOku: 'Ortak: Devamını oku',
  anasayfayaDon: 'Ortak: Anasayfaya dön',
  anasayfa: 'Ortak: Anasayfa',
  menuAc: 'Ortak: Menüyü aç',
  menuKapat: 'Ortak: Menüyü kapat',
  dilEtiketi: 'Ortak: Dil',
  whatsappYaz: 'Ortak: WhatsApp ile yazın',
  arayin: 'Ortak: Arayın',
  icerigeGec: 'Ortak: İçeriğe geç',
  anaMenu: 'Ortak: Ana menü (erişilebilirlik)',
  sayfaKonumu: 'Ortak: Sayfa konumu (breadcrumb)',
  // Nav
  navAnasayfa: 'Menü: Anasayfa',
  navRehber: 'Menü: Ney Rehberi',
  navAkortlar: 'Menü: Akortlar',
  navCanta: 'Menü: Ney Çantası',
  navAtolye: 'Menü: Atölye',
  navGaleri: 'Menü: Galeri',
  navBasin: 'Menü: Basında Biz',
  navSiparis: 'Menü: Ney Siparişi',
  navIletisim: 'Menü: İletişim',
  // Footer
  footerBeyit: 'Alt bilgi: Beyit (" / " ile dizelere bölünür)',
  footerHakkinda: 'Alt bilgi: Hakkında paragrafı',
  footerHizliBaglantilar: 'Alt bilgi: Hızlı Bağlantılar başlığı',
  footerRehberBaglantilari: 'Alt bilgi: Ney Rehberi başlığı',
  footerIletisimBaslik: 'Alt bilgi: İletişim başlığı',
  footerYasalEtiketi: 'Alt bilgi: Yasal (erişilebilirlik)',
  footerKvkk: 'Alt bilgi: KVKK Aydınlatma Metni',
  footerGizlilik: 'Alt bilgi: Gizlilik Politikası',
  footerTelif: 'Alt bilgi: Telif ({year} yıl yerine geçer)',
  // NotFound
  bulunamadiBaslik: '404: Başlık',
  bulunamadiMetin: '404: Açıklama',
  // Forms
  formZorunlu: 'Form: zorunlu etiketi',
  formAd: 'Form: Adınız Soyadınız',
  formTelefon: 'Form: Telefon',
  formEposta: 'Form: E-posta',
  formKonu: 'Form: Konu',
  formMesaj: 'Form: Mesajınız',
  formOnay: 'Form: Aydınlatma onayı (<link>...</link> bağlantı olur)',
  formGonderiliyor: 'Form: Gönderiliyor…',
  formBasarili: 'Form: Başarı mesajı',
  hataDogrulama: 'Form hatası: Genel doğrulama uyarısı',
  hataSunucu: 'Form hatası: Sunucu / gönderilemedi uyarısı',
  hataAd: 'Form hatası: Ad alanı',
  hataTelefon: 'Form hatası: Telefon alanı',
  hataEposta: 'Form hatası: E-posta alanı',
  hataAdet: 'Form hatası: Adet alanı',
  hataMesaj: 'Form hatası: Mesaj alanı',
  hataOnay: 'Form hatası: Aydınlatma onayı',
  hataAkort: 'Form hatası: Akort seçimi',
  hataNot: 'Form hatası: Not uzunluğu',
  hataKonu: 'Form hatası: Konu uzunluğu',
} as const

export type UiKey = keyof typeof LABELS
export const UI_KEYS = Object.keys(LABELS) as readonly UiKey[]

export const UiMetinleri: GlobalConfig = {
  slug: 'ui-metinleri',
  label: 'Arayüz metinleri',
  access: { read: adminRead.read, update: adminWrite.update },
  hooks: { afterChange: [revalidateHooks('ui-metinleri').afterChange] },
  fields: UI_KEYS.map((k) => ({
    name: k,
    label: LABELS[k],
    type: k === 'varsayilanAciklama' || k === 'footerHakkinda' || k === 'formOnay' ? ('textarea' as const) : ('text' as const),
    required: true,
    localized: true,
  })),
}
