'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useRef } from 'react'

import { InstagramIcon } from '@/components/ui/InstagramIcon'
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon'
import type { Locale } from '@/i18n/config'

import { LanguageSwitcher } from './LanguageSwitcher'
import { isActivePath, type NavItem } from './NavLinks'

type MobileNavLabels = {
  siteName: string
  openMenu: string
  closeMenu: string
  mainNav: string
  whatsapp: string
  language: string
}

type MobileNavContact = {
  telHref: string
  phoneDisplay: string
  whatsappHref: string
  instagramUrl?: string | null
  instagramHandle?: string | null
}

export function MobileNav({
  items,
  homeHref,
  locale,
  labels,
  contact,
  className = '',
}: {
  items: NavItem[]
  homeHref: string
  locale: Locale
  labels: MobileNavLabels
  contact: MobileNavContact
  className?: string
}) {
  const pathname = usePathname()
  const ref = useRef<HTMLDialogElement>(null)
  const close = () => ref.current?.close()
  return (
    <>
      <button
        type="button"
        className={`inline-flex size-11 items-center justify-center text-murekkep ${className}`}
        aria-label={labels.openMenu}
        aria-haspopup="dialog"
        onClick={() => ref.current?.showModal()}
      >
        <svg aria-hidden="true" width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M3 8h20M3 13h20M3 18h13" />
        </svg>
      </button>
      <dialog
        ref={ref}
        aria-label={labels.mainNav}
        className="m-0 h-dvh max-h-none w-full max-w-none overscroll-contain bg-murekkep p-0 text-kagit backdrop:bg-murekkep"
      >
        <div className="flex min-h-full flex-col px-5 pb-10 pt-4 sm:px-8">
          <div className="flex items-center justify-between gap-4">
            <span className="font-display text-xl text-kagit">{labels.siteName}</span>
            <button
              type="button"
              className="inline-flex size-11 items-center justify-center text-kagit"
              aria-label={labels.closeMenu}
              onClick={close}
            >
              <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M5 5l14 14M19 5L5 19" />
              </svg>
            </button>
          </div>
          <nav aria-label={labels.mainNav} className="mt-8 flex-1">
            <ul className="border-t border-kagit/15">
              {items.map((i, idx) => (
                <li key={i.href} className="border-b border-kagit/15">
                  <Link
                    href={i.href}
                    onClick={close}
                    aria-current={isActivePath(pathname, i.href, homeHref) ? 'page' : undefined}
                    className="flex items-baseline gap-4 py-3.5 font-display text-[1.875rem] leading-tight text-kagit transition-colors hover:text-altin aria-[current=page]:text-altin sm:text-4xl"
                  >
                    <span aria-hidden="true" className="index-num w-6 shrink-0 text-sm text-kamis">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    {i.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-10 flex flex-wrap items-end justify-between gap-6 text-sm">
            <div className="space-y-2">
              <p>
                <a href={contact.telHref} dir="ltr" className="link-underline text-lg text-kagit">
                  {contact.phoneDisplay}
                </a>
              </p>
              <p>
                <a
                  href={contact.whatsappHref}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center gap-2 text-kamis hover:text-kagit"
                >
                  <WhatsAppIcon />
                  <span className="link-underline">{labels.whatsapp}</span>
                </a>
              </p>
              {contact.instagramUrl && contact.instagramHandle && (
                <p>
                  <a
                    href={contact.instagramUrl}
                    target="_blank"
                    rel="noopener"
                    dir="ltr"
                    className="inline-flex items-center gap-2 text-kamis hover:text-kagit"
                  >
                    <InstagramIcon />
                    <span className="link-underline">{contact.instagramHandle}</span>
                  </a>
                </p>
              )}
            </div>
            <LanguageSwitcher locale={locale} label={labels.language} tone="dark" />
          </div>
        </div>
      </dialog>
    </>
  )
}
