import { StoryblokRichText, type StoryblokReactRichTextProps } from '@storyblok/react'
import { ComponentPropsWithoutRef } from 'react'
import type { StoryblokMultilink } from '@/.storyblok/types/storyblok'
import { Link } from '@/i18n/navigation'
import { getHref } from '@/lib/getHref'
import { StoryblokBlock } from '@/lib/storyblok'

type DivProps = Omit<ComponentPropsWithoutRef<'div'>, 'children'>

function RichTextLink({ attrs, children }: StoryblokReactRichTextProps<'link'>) {
  const { href, target, linktype, anchor } = attrs ?? {}
  if (linktype === 'story') {
    // The stored href is a bare slug (`about`), which a browser resolves
    // relative to the current page.
    const link = {
      linktype,
      cached_url: href ?? '',
      anchor: anchor ?? undefined,
    } as StoryblokMultilink
    return (
      <Link href={getHref(link)} target={target ?? undefined}>
        {children}
      </Link>
    )
  }
  if (linktype === 'email') {
    return <a href={`mailto:${href}`}>{children}</a>
  }
  return (
    <a href={href ?? '#'} target={target ?? undefined}>
      {children}
    </a>
  )
}

function RichTextBlok({ attrs }: StoryblokReactRichTextProps<'blok'>) {
  if (!Array.isArray(attrs.body)) return null
  return attrs.body.map((block, index) => (
    <StoryblokBlock key={block._uid ?? index} block={block} />
  ))
}

export function RichTextRenderer({
  text,
  ...props
}: {
  text: any
} & DivProps) {
  return (
    <StoryblokRichText
      document={text}
      components={{ link: RichTextLink, blok: RichTextBlok }}
      {...props}
    />
  )
}
