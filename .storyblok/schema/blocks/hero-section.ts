import { defineBlock, defineField } from '@storyblok/schema'
import { eyebrowSchema, headlineSchema } from '../schared/fields.ts'

export const heroSectionBlock = defineBlock({
  name: 'hero_section',
  display_name: 'Hero Section',
  is_root: false,
  is_nestable: true,
  fields: [
    eyebrowSchema,
    defineField('headline', {
      ...headlineSchema,
      required: true,
    }),
    defineField('lead', {
      type: 'richtext',
    }),
    defineField('image', {
      filetypes: ['images'],
      type: 'asset',
    }),
    defineField('link', {
      type: 'multilink',
    }),
    defineField('label', {
      type: 'text',
    }),
  ],
})
