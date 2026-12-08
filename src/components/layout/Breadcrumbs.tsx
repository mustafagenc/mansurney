import Link from 'next/link'

export type Crumb = { label: string; href?: string }

export function Breadcrumbs({ items, label, className = '' }: { items: Crumb[]; label: string; className?: string }) {
  return (
    <nav aria-label={label} className={className}>
      <ol className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.8125rem] leading-snug text-metin-soluk">
        {items.map((c, i) => (
          <li key={i} className="flex items-center gap-2.5">
            {i > 0 && (
              <span aria-hidden="true" className="text-metin-soluk/60">
                /
              </span>
            )}
            {c.href ? (
              <Link href={c.href} className="link-underline transition-colors hover:text-murekkep">
                {c.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-murekkep">
                {c.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
