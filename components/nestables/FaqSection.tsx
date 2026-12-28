import type { BlockStoryblok } from '@storyblok-schema-types'
import { storyblokEditable } from '@storyblok/react'
import FaqItem from '@/components/nestables/FaqItem'

export default function FaqSection({ block }: { block: BlockStoryblok<'faq_section'> }) {
  return (
    <section
      className="container mx-auto px-4 py-12"
      itemScope
      itemType="https://schema.org/FAQPage"
      {...storyblokEditable(block)}
    >
      {block.headline && <h2 className="mb-4">{block.headline}</h2>}
      {block.items?.map(item => (
        <FaqItem block={item} key={item._uid} groupName={`faq-${block._uid}`} />
      ))}
    </section>
  )
}
