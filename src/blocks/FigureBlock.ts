import type { Block } from 'payload'

export const FigureBlock: Block = {
  slug: 'figure',
  labels: { singular: 'Görsel (Figure)', plural: 'Görseller (Figure)' },
  fields: [
    { name: 'gorsel', label: 'Görsel', type: 'upload', relationTo: 'media', required: true },
    {
      name: 'alt',
      label: 'Alternatif metin (boşsa görselin kendi alt metni kullanılır)',
      type: 'text',
      localized: true,
    },
    { name: 'altyazi', label: 'Altyazı (isteğe bağlı)', type: 'text', localized: true },
  ],
}
