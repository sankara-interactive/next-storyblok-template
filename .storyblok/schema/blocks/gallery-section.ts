import { defineBlock, defineField } from '@storyblok/schema'
import { headlineSchema } from '../schared/fields.ts'

export const gallerySectionBlock = defineBlock({
  name: 'gallery_section',
  display_name: 'Gallery Section',
  is_root: false,
  is_nestable: true,
  fields: [
    headlineSchema,
    defineField('images', {
      filetypes: ['images'],
      type: 'multiasset',
    }),
  ],
})
