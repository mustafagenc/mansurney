'use client'

import { LOCALES, localizedPath, resolvePath, type Locale } from '@/i18n/config'

const labels: Record<Locale, string> = { tr: 'Türkçe', en: 'English', ar: 'العربية' }

const tones = {
  light: 'border-murekkep/25 text-murekkep hover:border-murekkep',
  dark: 'border-kagit/30 text-kagit hover:border-kagit',
} as const

export function LanguageSwitcher({
  locale,
  label,
  tone = 'light',
  className = '',
}: {
  locale: Locale
  label: string
  tone?: keyof typeof tones
  className?: string
}) {
  return (
    <label className={`relative inline-flex items-center ${className}`}>
      <span className="sr-only">{label}</span>
      <select
        className={`cursor-pointer appearance-none rounded-none border-0 border-b bg-transparent py-1.5 pe-6 ps-0 text-[0.875rem] font-semibold transition-colors disabled:opacity-60 ${tones[tone]}`}
        value={locale}
        onChange={(e) => {
          const next = e.target.value as Locale
          const alt = document.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${next}"]`)
          if (alt) {
            const url = new URL(alt.href)
            window.location.assign(url.pathname + window.location.search + window.location.hash)
            return
          }
          const resolved = resolvePath(window.location.pathname)
          const target =
            resolved && !('redirect' in resolved) && resolved.key !== 'rehber' && resolved.key !== 'yasal'
              ? localizedPath(resolved.key, next)
              : localizedPath('home', next)
          window.location.assign(target + window.location.search + window.location.hash)
        }}
      >
        {LOCALES.map((l) => (
          <option key={l} value={l} lang={l} className="text-murekkep">
            {labels[l]}
          </option>
        ))}
      </select>
      <svg
        aria-hidden="true"
        width="10"
        height="6"
        viewBox="0 0 10 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        className={`pointer-events-none absolute end-0.5 ${tone === 'dark' ? 'text-kagit' : 'text-murekkep'}`}
      >
        <path d="M1 1l4 4 4-4" />
      </svg>
    </label>
  )
}
