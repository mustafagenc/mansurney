import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'

// Spec §3.4: dikdörtgen, küçük büyük-harf etiket, hap yok.
const base =
  'inline-flex items-center justify-center gap-2.5 text-[0.8125rem] font-semibold uppercase leading-none tracking-[0.12em] transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60 rtl:text-sm rtl:tracking-normal'
const box = 'rounded-[2px] px-6 py-3.5'

const variants = {
  primary: `${box} bg-murekkep text-kagit hover:bg-yesil`,
  onDark: `${box} bg-altin text-murekkep hover:bg-kamis`,
  secondary: `${box} relative isolate border border-current bg-transparent before:absolute before:inset-0 before:-z-10 before:bg-current before:opacity-0 before:transition-opacity before:duration-200 hover:before:opacity-10`,
  link: 'group py-1',
} as const

export type ButtonVariant = keyof typeof variants

type Common = { variant?: ButtonVariant; children: ReactNode; className?: string }
type AsLink = Common & { href: string }
type AsButton = Common & Omit<ComponentProps<'button'>, 'className' | 'children'> & { href?: undefined }

export function Button(props: AsLink | AsButton) {
  const { variant = 'primary', className = '', children } = props
  const cls = `${base} ${variants[variant]} ${className}`
  const content =
    variant === 'link' ? (
      <>
        <span className="link-underline">{children}</span>
        <span
          aria-hidden="true"
          className="inline-block transition-transform duration-200 group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1"
        >
          →
        </span>
      </>
    ) : (
      children
    )
  if (props.href !== undefined) {
    if (props.href.startsWith('http')) {
      return (
        <a href={props.href} target="_blank" rel="noopener" className={cls}>
          {content}
        </a>
      )
    }
    return (
      <Link href={props.href} className={cls}>
        {content}
      </Link>
    )
  }
  const { variant: _v, className: _c, children: _ch, href: _h, ...rest } = props
  return (
    <button className={cls} {...rest}>
      {content}
    </button>
  )
}
