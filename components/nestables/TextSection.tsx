import type { BlockStoryblok } from '@storyblok-schema-types'
import { storyblokEditable } from '@storyblok/react'
import { RichTextRenderer } from '@/components/helpers/RichTextRenderer'
import { SbLink } from '@/components/helpers/SbLink'
import { hasLink } from '@/lib/getHref'

export default function TextSection({ block }: { block: BlockStoryblok<'text_section'> }) {
  const HeadingTag = block.level === 'h3' ? 'h3' : 'h2'

  return (
    <section className="container mx-auto px-4 py-12" {...storyblokEditable(block)}>
      {block.eyebrow && <p className="text-sm uppercase tracking-wide mb-2">{block.eyebrow}</p>}
      {block.headline && <HeadingTag className="mb-4">{block.headline}</HeadingTag>}
      {block.lead && <RichTextRenderer text={block.lead} className="sankara-richtext mb-6" />}
      {hasLink(block.link) && (
        <SbLink link={block.link} className="rounded-card inline-block border px-4 py-2">
          {block.label || 'Mehr erfahren'}
        </SbLink>
      )}
    </section>
  )
}
