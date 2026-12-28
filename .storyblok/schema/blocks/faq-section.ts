import { defineBlock, defineField } from '@storyblok/schema'
import { headlineSchema } from '../schared/fields.ts'

export const faqSectionBlock = defineBlock({
  name: 'faq_section',
  display_name: 'FAQ Section',
  is_root: false,
  is_nestable: true,
  fields: [
    headlineSchema,
    defineField('items', {
      allow: ['faq_item'],
      type: 'bloks',
    }),
  ],
})
