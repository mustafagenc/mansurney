import Image from 'next/image'
import Link from 'next/link'

import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon'
import { localizedPath, type Locale } from '@/i18n/config'
import { getSiteAyarlari, getUi } from '@/lib/data'
import { socialHandle, telUrl, whatsappUrl } from '@/lib/format'

import { LanguageSwitcher } from './LanguageSwitcher'
import { MobileNav } from './MobileNav'
import { NavLinks, type NavItem } from './NavLinks'

export async function Header({ locale }: { locale: Locale }) {
  const [ui, ayarlar] = await Promise.all([getUi(locale), getSiteAyarlari(locale)])
  const homeHref = localizedPath('home', locale)
  const orderHref = localizedPath('siparis', locale)
  const waHref = whatsappUrl(ayarlar.whatsapp)
  const igUrl = ayarlar.sosyal?.instagram?.trim() || null

  const items: NavItem[] = [
    { href: homeHref, label: ui.navAnasayfa },
    { href: localizedPath('ney-rehberi', locale), label: ui.navRehber },
    { href: localizedPath('akortlar', locale), label: ui.navAkortlar },
    { href: localizedPath('galeri', locale), label: ui.navGaleri },
    { href: localizedPath('basinda-biz', locale), label: ui.navBasin },
    { href: localizedPath('iletisim', locale), label: ui.navIletisim },
  ]

  return (
    <>
      <a
        href="#icerik"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:bg-altin focus:px-4 focus:py-2 focus:text-murekkep"
      >
        {ui.icerigeGec}
      </a>
      <header className="sticky top-0 z-40 border-b border-murekkep/10 bg-kagit/85 backdrop-blur-md">
        <Container className="flex h-18 items-center justify-between gap-6 lg:h-20">
          <Link href={homeHref} className="flex shrink-0 items-center gap-3">
            <Image src="/images/brand/amblem.svg" alt="" width={40} height={40} />
            <span className="leading-none">
              <span className="block font-display text-[1.375rem] text-murekkep">{ui.siteAdi}</span>
              <span className="mt-1.5 block text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-altin-metin rtl:text-xs rtl:tracking-normal">
                {ui.altBaslik}
              </span>
            </span>
          </Link>
          <NavLinks items={items.slice(1)} homeHref={homeHref} label={ui.anaMenu} className="hidden xl:block" />
          <div className="flex items-center gap-5">
            <div className="hidden md:block">
              <LanguageSwitcher locale={locale} label={ui.dilEtiketi} />
            </div>
            <div className="hidden items-stretch gap-3 sm:flex">
              <a
                href={waHref}
                target="_blank"
                rel="noopener"
                aria-label={ui.whatsappYaz}
                title={ui.whatsappYaz}
                className="flex items-center justify-center rounded-[2px] bg-[#25D366] px-3.5 text-kagit transition-colors duration-200 hover:bg-[#1EBE5A]"
              >
                <WhatsAppIcon className="size-6" />
              </a>
              <Button href={orderHref}>{ui.navSiparis}</Button>
            </div>
            <MobileNav
              items={[...items, { href: orderHref, label: ui.navSiparis }]}
              homeHref={homeHref}
              locale={locale}
              labels={{
                siteName: ui.siteAdi,
                openMenu: ui.menuAc,
                closeMenu: ui.menuKapat,
                mainNav: ui.anaMenu,
                whatsapp: ui.whatsappYaz,
                language: ui.dilEtiketi,
              }}
              contact={{
                telHref: telUrl(ayarlar.telefon),
                phoneDisplay: ayarlar.gorunenTelefon,
                whatsappHref: waHref,
                instagramUrl: igUrl,
                instagramHandle: igUrl ? socialHandle(igUrl) : null,
              }}
              className="-me-2.5 xl:hidden"
            />
          </div>
        </Container>
      </header>
    </>
  )
}
