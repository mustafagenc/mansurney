import Image from 'next/image'
import Link from 'next/link'

import { Container } from '@/components/ui/Container'
import { InstagramIcon } from '@/components/ui/InstagramIcon'
import { ReedDivider } from '@/components/ui/ReedDivider'
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon'
import { localizedPath, rehberPath, yasalPath, type Locale } from '@/i18n/config'
import { getRehberBaglantilari, getSiteAyarlari, getUi, getYasalSlugHaritasi } from '@/lib/data'
import { telUrl, tpl, whatsappUrl } from '@/lib/format'

const heading = 'mb-5 font-body text-eyebrow uppercase text-altin rtl:text-sm rtl:tracking-normal'
const link = 'link-underline transition-colors duration-200 hover:text-kagit'

export async function Footer({ locale }: { locale: Locale }) {
  const [ui, ayarlar, guides, yasalSlugs] = await Promise.all([
    getUi(locale),
    getSiteAyarlari(locale),
    getRehberBaglantilari(locale),
    getYasalSlugHaritasi(),
  ])

  const socialEntries: Array<[string, string]> = [
    ['instagram', ayarlar.sosyal?.instagram ?? ''],
    ['youtube', ayarlar.sosyal?.youtube ?? ''],
    ['facebook', ayarlar.sosyal?.facebook ?? ''],
  ].filter((e): e is [string, string] => e[1].trim().length > 0)

  const coupletLines = ui.footerBeyit.split(' / ')
  const kvkkSlug = yasalSlugs.kvkk?.[locale]
  const privacySlug = yasalSlugs.privacy?.[locale]

  return (
    <footer className="bg-murekkep text-kagit/75">
      <Container>
        <div className="border-b border-kagit/15 py-16 md:py-24">
          <ReedDivider className="mb-8 justify-start" />
          <p className="max-w-5xl font-display text-[clamp(1.75rem,4vw,3.25rem)] leading-[1.15] italic text-kamis">
            {coupletLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </p>
        </div>

        <div className="grid gap-12 py-14 text-[0.9375rem] md:grid-cols-2 md:py-16 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <Link href={localizedPath('home', locale)} className="inline-flex items-center gap-3">
              <Image src="/images/brand/amblem.svg" alt="" width={40} height={40} />
              <span className="leading-none">
                <span className="block font-display text-[1.375rem] text-kagit">{ui.siteAdi}</span>
                <span className="mt-1.5 block text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-kamis rtl:text-xs rtl:tracking-normal">
                  {ui.altBaslik}
                </span>
              </span>
            </Link>
            <p className="mt-6 max-w-[40ch] leading-relaxed">{ui.footerHakkinda}</p>
            {socialEntries.length > 0 && (
              <ul className="mt-6 flex gap-5">
                {socialEntries.map(([name, url]) => (
                  <li key={name}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener"
                      className="inline-flex items-center gap-2 capitalize transition-colors duration-200 hover:text-kagit"
                    >
                      {name === 'instagram' && <InstagramIcon />}
                      <span className="link-underline">{name}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="lg:col-span-2">
            <h2 className={heading}>{ui.footerRehberBaglantilari}</h2>
            <ul className="space-y-3">
              {guides.map((g) => (
                <li key={g.anahtar}>
                  <Link href={rehberPath(g.slug, locale)} className={link}>
                    {g.baslik}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className={heading}>{ui.footerHizliBaglantilar}</h2>
            <ul className="space-y-3">
              <li>
                <Link href={localizedPath('siparis', locale)} className={link}>
                  {ui.navSiparis}
                </Link>
              </li>
              <li>
                <Link href={localizedPath('basinda-biz', locale)} className={link}>
                  {ui.navBasin}
                </Link>
              </li>
              <li>
                <Link href={localizedPath('ney-cantasi', locale)} className={link}>
                  {ui.navCanta}
                </Link>
              </li>
              <li>
                <Link href={localizedPath('atolye', locale)} className={link}>
                  {ui.navAtolye}
                </Link>
              </li>
              <li>
                <Link href={localizedPath('galeri', locale)} className={link}>
                  {ui.navGaleri}
                </Link>
              </li>
              <li>
                <Link href={localizedPath('iletisim', locale)} className={link}>
                  {ui.navIletisim}
                </Link>
              </li>
            </ul>
          </div>

          <address className="not-italic lg:col-span-4">
            <h2 className={heading}>{ui.footerIletisimBaslik}</h2>
            <p className="leading-relaxed">
              {ayarlar.adres.sokak},
              <br />
              <span className="whitespace-nowrap">
                {ayarlar.adres.ilce} / {ayarlar.adres.il}
              </span>
            </p>
            <p className="mt-5">
              <a href={telUrl(ayarlar.telefon)} dir="ltr" className={`font-display text-2xl text-kagit ${link}`}>
                {ayarlar.gorunenTelefon}
              </a>
            </p>
            <p className="mt-3">
              <a href={`mailto:${ayarlar.eposta}`} dir="ltr" className={link}>
                {ayarlar.eposta}
              </a>
            </p>
            <p className="mt-3">
              <a
                href={whatsappUrl(ayarlar.whatsapp)}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center gap-2 transition-colors duration-200 hover:text-kagit"
              >
                <WhatsAppIcon />
                <span className="link-underline">{ui.whatsappYaz}</span>
              </a>
            </p>
          </address>
        </div>

        <div className="flex flex-col gap-4 border-t border-kagit/15 py-8 text-[0.8125rem] sm:flex-row sm:items-center sm:justify-between">
          <span>{tpl(ui.footerTelif, { year: new Date().getFullYear() })}</span>
          <ul aria-label={ui.footerYasalEtiketi} className="flex flex-wrap gap-x-6 gap-y-2">
            {kvkkSlug && (
              <li>
                <Link href={yasalPath(kvkkSlug, locale)} className={link}>
                  {ui.footerKvkk}
                </Link>
              </li>
            )}
            {privacySlug && (
              <li>
                <Link href={yasalPath(privacySlug, locale)} className={link}>
                  {ui.footerGizlilik}
                </Link>
              </li>
            )}
          </ul>
        </div>
      </Container>
    </footer>
  )
}
