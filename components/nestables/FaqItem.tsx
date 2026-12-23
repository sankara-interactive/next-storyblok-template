import type { BlockStoryblok } from '@storyblok-schema-types'
import { storyblokEditable } from '@storyblok/react'
import { Disclosure } from '@sankara-ui/core'
import { RichTextRenderer } from '@/components/helpers/RichTextRenderer'

export default function FaqItem({
  block,
  groupName,
}: {
  block: BlockStoryblok<'faq_item'>
  /* `<details name>` groups document-wide, so the parent section scopes it by its own _uid */
  groupName?: string
}) {
  return (
    <Disclosure
      name={groupName}
      summary={
        <h3 className="h4" itemProp="name">
          {block.question}
        </h3>
      }
      itemScope
      itemProp="mainEntity"
      itemType="https://schema.org/Question"
      {...storyblokEditable(block)}
    >
      <div itemScope itemProp="acceptedAnswer" itemType="https://schema.org/Answer">
        {block.answer && (
          <RichTextRenderer text={block.answer} className="sankara-richtext" itemProp="text" />
        )}
      </div>
    </Disclosure>
  )
}
