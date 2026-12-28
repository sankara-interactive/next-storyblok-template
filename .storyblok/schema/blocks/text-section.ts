import { defineBlock, defineField } from '@storyblok/schema'
import { headlineSchema, eyebrowSchema } from '../schared/fields.ts'

export const textSectionBlock = defineBlock({
  name: 'text_section',
  display_name: 'Text Section',
  is_root: false,
  is_nestable: true,
  fields: [
    eyebrowSchema,
    headlineSchema,
    defineField('level', {
      default_value: 'h2',
      options: [
        {
          name: 'H2',
          value: 'h2',
        },
        {
          name: 'H3',
          value: 'h3',
        },
      ],
      type: 'option',
    }),
    defineField('lead', {
      type: 'richtext',
    }),
    defineField('link', {
      type: 'multilink',
    }),
    defineField('label', {
      type: 'text',
    }),
  ],
})
