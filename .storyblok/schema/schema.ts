import { defineSchema } from '@storyblok/schema';
import type { Schema as InferSchema, Story as InferStory } from '@storyblok/schema';
import type { BlockContent, MapiStory as InferStoryMapi } from '@storyblok/schema';

import { faqItemBlock } from './blocks/faq-item';
import { faqSectionBlock } from './blocks/faq-section';
import { featureBlock } from './blocks/feature';
import { gallerySectionBlock } from './blocks/gallery-section';
import { gridBlock } from './blocks/grid';
import { heroSectionBlock } from './blocks/hero-section';
import { pageBlock } from './blocks/page';
import { redirectBlock } from './blocks/redirect';
import { redirectsBlock } from './blocks/redirects';
import { teaserBlock } from './blocks/teaser';
import { textSectionBlock } from './blocks/text-section';
import { metaFieldsFieldPlugin } from './field-plugins/meta-fields';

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
});

export type Schema = InferSchema<typeof schema>;
export type Blocks = Schema['blocks'];
export type FieldPlugins = Schema['fieldPlugins'];
export type Story = InferStory<Blocks, FieldPlugins>;
export type StoryMapi = InferStoryMapi<Blocks, FieldPlugins>;

// Type a component's props by block name: `Block<"hero">`.
export type Block<TName extends Blocks['name']> = BlockContent<
  Extract<Blocks, { name: TName }>,
  Blocks,
  FieldPlugins
>;

// Loose union of every block's content, for a dynamic component dispatcher.
export type AnyBlock = BlockContent<Blocks, Blocks, FieldPlugins>;
