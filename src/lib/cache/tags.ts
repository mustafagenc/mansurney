export type Tag =
  | 'ayarlar'
  | 'ui'
  | 'sayfaMetinleri'
  | 'media'
  | 'sesler'
  | 'anasayfa'
  | 'rehber'
  | 'akortlar'
  | 'canta'
  | 'atolye'
  | 'galeri'
  | 'basin'
  | 'yasal'

/** Hangi içerik kaynağının (koleksiyon/global slug) hangi önbellek etiketlerini düşürdüğü. */
export const TAGS_BY_SOURCE: Record<string, Tag[]> = {
  'site-ayarlari': ['ayarlar'],
  'ui-metinleri': ['ui'],
  'sayfa-metinleri': ['sayfaMetinleri'],
  media: ['media', 'anasayfa', 'rehber', 'canta', 'atolye', 'galeri', 'basin'],
  sesler: ['sesler', 'akortlar'],
  anasayfa: ['anasayfa'],
  'rehber-yazilari': ['rehber'],
  akortlar: ['akortlar'],
  'canta-sayfasi': ['canta'],
  'canta-modelleri': ['canta'],
  'atolye-sayfasi': ['atolye'],
  galeri: ['galeri'],
  'basin-haberleri': ['basin'],
  'yasal-sayfalar': ['yasal'],
}
