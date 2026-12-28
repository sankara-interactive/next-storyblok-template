import { defineSchema } from '@storyblok/schema'
import type { Schema as InferSchema, Story as InferStory } from '@storyblok/schema'
import type { BlockContent, MapiStory as InferStoryMapi } from '@storyblok/schema'

import { faqItemBlock } from './blocks/faq-item.ts'
import { faqSectionBlock } from './blocks/faq-section.ts'
import { featureBlock } from './blocks/feature.ts'
import { gallerySectionBlock } from './blocks/gallery-section.ts'
import { gridBlock } from './blocks/grid.ts'
import { heroSectionBlock } from './blocks/hero-section.ts'
import { pageBlock } from './blocks/page.ts'
import { redirectBlock } from './blocks/redirect.ts'
import { redirectsBlock } from './blocks/redirects.ts'
import { teaserBlock } from './blocks/teaser.ts'
import { textSectionBlock } from './blocks/text-section.ts'
import { metaFieldsFieldPlugin } from './field-plugins/meta-fields.ts'

export const schema = defineSchema({
  blocks: {
    faqItemBlock,
    faqSectionBlock,
    featureBlock,
    gallerySectionBlock,
    gridBlock,
    heroSectionBlock,
    pageBlock,
    redirectBlock,
    redirectsBlock,
    teaserBlock,
    textSectionBlock,
  },
  fieldPlugins: {
    metaFieldsFieldPlugin,
  },
})

export type Schema = InferSchema<typeof schema>
export type Blocks = Schema['blocks']
export type FieldPlugins = Schema['fieldPlugins']
export type Story = InferStory<Blocks, FieldPlugins>
export type StoryMapi = InferStoryMapi<Blocks, FieldPlugins>

// Type a component's props by block name: `Block<"hero">`.
export type Block<TName extends Blocks['name']> = BlockContent<
  Extract<Blocks, { name: TName }>,
  Blocks,
  FieldPlugins
>
export type BlockStoryblok<TName extends Blocks['name']> = Block<TName>

// Loose union of every block's content, for a dynamic component dispatcher.
export type AnyBlock = BlockContent<Blocks, Blocks, FieldPlugins>
