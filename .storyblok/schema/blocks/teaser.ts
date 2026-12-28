import { defineBlock } from '@storyblok/schema'
import { headlineSchema } from '../schared/fields.ts'

export const teaserBlock = defineBlock({
  name: 'teaser',
  is_root: false,
  is_nestable: true,
  fields: [headlineSchema],
})
