import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { tr } from '@payloadcms/translations/languages/tr'
import { appendFileSync } from 'fs'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Akortlar } from './collections/Akortlar'
import { BasinHaberleri } from './collections/BasinHaberleri'
import { CantaModelleri } from './collections/CantaModelleri'
import { Galeri } from './collections/Galeri'
import { Media } from './collections/Media'
import { RehberYazilari } from './collections/RehberYazilari'
import { Sesler } from './collections/Sesler'
import { Users } from './collections/Users'
import { YasalSayfalar } from './collections/YasalSayfalar'
import { Anasayfa } from './globals/Anasayfa'
import { AtolyeSayfasi } from './globals/AtolyeSayfasi'
import { CantaSayfasi } from './globals/CantaSayfasi'
import { SayfaMetinleri } from './globals/SayfaMetinleri'
import { SiteAyarlari } from './globals/SiteAyarlari'
import { UiMetinleri } from './globals/UiMetinleri'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// Kabul kontrolü için: SORGU_LOG ayarlıysa Drizzle'ın çalıştırdığı her SQL sorgusu bu dosyaya
// bir satır olarak eklenir (scripts/sorgu-kontrol.mjs okur). Ayarlı değilse günlük kapalı.
const sorguLog = process.env.SORGU_LOG
const logger = sorguLog
  ? {
      logQuery: (query: string) => {
        try {
          appendFileSync(sorguLog, query.replace(/\s+/g, ' ') + '\n')
        } catch {
          // Günlük yazılamazsa sorgu yine de çalışsın.
        }
      },
    }
  : false

// Şema `push` (otomatik eşitleme) yalnızca yerel veritabanında açık; uzak/Neon'da migration kullanılır.
const dbHost = (() => {
  try {
    return new URL(process.env.DATABASE_URL || '').hostname.replace(/^\[|\]$/g, '')
  } catch {
    return ''
  }
})()
const yerelDb = ['localhost', '127.0.0.1', '::1'].includes(dbHost)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [
    Users,
    Media,
    Sesler,
    RehberYazilari,
    Akortlar,
    CantaModelleri,
    Galeri,
    BasinHaberleri,
    YasalSayfalar,
  ],
  globals: [SiteAyarlari, UiMetinleri, SayfaMetinleri, Anasayfa, AtolyeSayfasi, CantaSayfasi],
  localization: {
    locales: [
      { code: 'tr', label: 'Türkçe' },
      { code: 'en', label: 'English' },
      { code: 'ar', label: 'العربية', rtl: true },
    ],
    defaultLocale: 'tr',
    fallback: true,
  },
  i18n: {
    supportedLanguages: { tr },
    fallbackLanguage: 'tr',
  },
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || 'mansurney-varsayilan-gizli-anahtar',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL,
    },
    push: yerelDb,
    migrationDir: path.resolve(dirname, 'migrations'),
    logger,
  }),
  sharp,
  plugins: [
    vercelBlobStorage({
      enabled: !!process.env.BLOB_READ_WRITE_TOKEN,
      alwaysInsertFields: true,
      collections: {
        media: { disablePayloadAccessControl: true },
        sesler: { disablePayloadAccessControl: true },
      },
      token: process.env.BLOB_READ_WRITE_TOKEN,
    }),
  ],
})
