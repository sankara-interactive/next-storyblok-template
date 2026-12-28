import type { BlockStoryblok } from '@storyblok-schema-types'
import { storyblokEditable } from '@storyblok/react'
import Image from 'next/image'
import { RichTextRenderer } from '@/components/helpers/RichTextRenderer'
import { SbLink } from '@/components/helpers/SbLink'
import { hasLink } from '@/lib/getHref'

export default function HeroSection({ block }: { block: BlockStoryblok<'hero_section'> }) {
  const linkStory = block.link?.linktype === 'story' ? block.link : undefined
  console.log(linkStory)
  return (
    <section className="container mx-auto px-4 py-16" {...storyblokEditable(block)}>
      {block.eyebrow && <p className="mb-2 text-sm tracking-wide uppercase">{block.eyebrow}</p>}
      <h1 className="mb-4">{block.headline}</h1>
      {block.lead && <RichTextRenderer text={block.lead} className="sankara-richtext mb-6" />}
      {hasLink(block.link) && block.label && (
        <SbLink link={block.link} className="rounded-card inline-block border px-4 py-2">
          {block.label}
        </SbLink>
      )}
      {block.image?.filename && (
        <Image
          src={block.image.filename}
          alt={block.image.alt ?? ''}
          width={1600}
          height={900}
          sizes="100vw"
          priority
          className="rounded-card mt-8 h-auto w-full object-cover"
        />
      )}
    </section>
  )
}
