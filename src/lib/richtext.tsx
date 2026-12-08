// Sunucu bileşeni: Lexical JSON → Mansur Ney editoryal JSX düzeni. Ziyaretçiye istemci editör kodu gönderilmez.
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import {
  RichText as LexicalRichText,
  type JSXConverter,
  type JSXConvertersFunction,
} from '@payloadcms/richtext-lexical/react'
import type { ReactNode } from 'react'

import { Figure } from '@/components/mdx/Figure'
import { rehberPath, yasalPath, type Locale } from '@/i18n/config'
import type { SlugMap } from '@/lib/data'
import { asMedia, toImageData } from '@/lib/media'

type Node = {
  type?: string
  tag?: string
  listType?: string
  text?: unknown
  children?: Node[]
  fields?: Record<string, unknown>
}

type Data = SerializedEditorState | null | undefined

export function plainText(node: Node): string {
  if (node.type === 'text') return typeof node.text === 'string' ? node.text : ''
  const parts = (node.children ?? []).map(plainText).filter(Boolean)
  if (node.type === 'root') return parts.join('\n\n')
  if (node.type === 'list') return parts.join('\n')
  return parts.join('')
}

export function lexicalToMarkdown(data: Data): string {
  const root = (data as { root?: Node } | null | undefined)?.root
  if (!root?.children) return ''
  const lines: string[] = []
  for (const child of root.children) {
    if (child.type === 'heading') {
      const hashes = child.tag === 'h3' ? '###' : '##'
      lines.push(`${hashes} ${plainText(child).trim()}`)
    } else if (child.type === 'list') {
      const items = (child.children ?? []).map((li, idx) =>
        child.listType === 'number' ? `${idx + 1}. ${plainText(li).trim()}` : `- ${plainText(li).trim()}`,
      )
      lines.push(items.join('\n'))
    } else if (child.type === 'quote') {
      lines.push(`> ${plainText(child).trim()}`)
    } else if (child.type === 'block') {
      const cap = typeof child.fields?.altyazi === 'string' ? child.fields.altyazi.trim() : ''
      if (cap) lines.push(`*[Görsel: ${cap}]*`)
    } else {
      const t = plainText(child).trim()
      if (t) lines.push(t)
    }
  }
  return lines.join('\n\n')
}

type LinkFields = {
  url?: string
  newTab?: boolean
  linkType?: 'custom' | 'internal'
  doc?: { relationTo?: string; value?: unknown } | null
}

function resolveLinkHref(
  fields: LinkFields,
  locale: Locale,
  rehberSlugs?: SlugMap,
  yasalSlugs?: SlugMap,
): string {
  if (fields.linkType === 'internal') {
    const val = fields.doc?.value
    const obj = val && typeof val === 'object' ? (val as { slug?: unknown; anahtar?: unknown }) : null
    const anahtar = typeof obj?.anahtar === 'string' ? obj.anahtar : ''
    const directSlug = typeof obj?.slug === 'string' ? obj.slug : ''
    if (fields.doc?.relationTo === 'rehber-yazilari') {
      const s = (anahtar && rehberSlugs?.[anahtar]?.[locale]) || directSlug
      if (s) return rehberPath(s, locale)
    }
    if (fields.doc?.relationTo === 'yasal-sayfalar') {
      const s = (anahtar && yasalSlugs?.[anahtar]?.[locale]) || directSlug
      if (s) return yasalPath(s, locale)
    }
    return '#'
  }
  return fields.url ?? ''
}

const isExternal = (url: string) => /^(https?:)?\/\//i.test(url)

function buildConverters(
  locale: Locale,
  rehberSlugs?: SlugMap,
  yasalSlugs?: SlugMap,
): JSXConvertersFunction {
  const link: JSXConverter = ({ node, nodesToJSX }) => {
    const fields = ((node as Node).fields ?? {}) as LinkFields
    const href = resolveLinkHref(fields, locale, rehberSlugs, yasalSlugs)
    const external = isExternal(href)
    const rel = [external || fields.newTab ? 'noopener' : '', fields.newTab ? 'noreferrer' : '']
      .filter(Boolean)
      .join(' ')
    return (
      <a
        href={href}
        rel={rel || undefined}
        target={fields.newTab ? '_blank' : undefined}
        className="text-murekkep underline decoration-altin decoration-1 underline-offset-[0.2em] transition-colors hover:text-yesil hover:decoration-2"
      >
        {nodesToJSX({ nodes: (node as Node).children as never })}
      </a>
    )
  }

  return ({ defaultConverters }) => ({
    ...defaultConverters,
    heading: ({ node, nodesToJSX }) => {
      const children = nodesToJSX({ nodes: node.children })
      if (node.tag === 'h3') {
        return <h3 className="mt-10 mb-3 text-[1.375rem] leading-snug md:text-2xl">{children}</h3>
      }
      return (
        <h2 className="mt-16 mb-5 text-[1.75rem] leading-tight before:mb-6 before:block before:h-px before:w-10 before:bg-altin md:text-[2.125rem]">
          {children}
        </h2>
      )
    },
    paragraph: ({ node, nodesToJSX }) => <p className="my-5">{nodesToJSX({ nodes: node.children })}</p>,
    list: ({ node, nodesToJSX }) => {
      const children = nodesToJSX({ nodes: node.children })
      if (node.listType === 'number') {
        return <ol className="my-6 list-decimal space-y-2 ps-6 marker:text-altin-metin">{children}</ol>
      }
      return <ul className="my-6 list-disc space-y-2 ps-6 marker:text-altin-metin">{children}</ul>
    },
    quote: ({ node, nodesToJSX }) => (
      <blockquote className="my-12 border-s border-altin ps-6 font-display text-[1.625rem] leading-snug italic text-murekkep md:ps-8 md:text-[2rem] [&>p]:my-0">
        {nodesToJSX({ nodes: node.children })}
      </blockquote>
    ),
    horizontalrule: () => <hr className="my-14 border-murekkep/10" />,
    link,
    autolink: link,
    text: ({ node }) => {
      let el: ReactNode = node.text
      const format = typeof node.format === 'number' ? node.format : 0
      if (format & 1) el = <strong className="font-semibold text-murekkep">{el}</strong>
      if (format & 2) el = <em>{el}</em>
      if (format & 8) el = <span className="underline">{el}</span>
      if (format & 16) el = <code>{el}</code>
      return el
    },
    blocks: {
      figure: ({ node }: { node: Node }) => {
        const f = node.fields ?? {}
        const media = asMedia(f.gorsel)
        const img = toImageData(media)
        if (!img) return null
        const alt =
          (typeof f.alt === 'string' && f.alt.trim()) ||
          (typeof media?.alt === 'string' && media.alt.trim()) ||
          ''
        const caption = typeof f.altyazi === 'string' && f.altyazi.trim() ? f.altyazi.trim() : undefined
        return <Figure src={img} alt={alt} caption={caption} />
      },
    },
  })
}

export function RichText({
  data,
  locale,
  rehberSlugs,
  yasalSlugs,
}: {
  data: Data
  locale: Locale
  rehberSlugs?: SlugMap
  yasalSlugs?: SlugMap
}): ReactNode {
  if (!data?.root) return null
  return (
    <div className="prose-editorial">
      <LexicalRichText
        data={data}
        converters={buildConverters(locale, rehberSlugs, yasalSlugs)}
        disableContainer
      />
    </div>
  )
}
