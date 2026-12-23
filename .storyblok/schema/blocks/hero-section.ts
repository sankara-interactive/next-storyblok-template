import {
  defineBlock,
  defineField,
} from '@storyblok/schema';

export const heroSectionBlock = defineBlock({
  name: 'hero_section',
  display_name: 'Hero Section',
  is_root: false,
  is_nestable: true,
  fields: [
    defineField('eyebrow', {
      type: 'text',
    }),
    defineField('headline', {
      required: true,
      type: 'text',
    }),
    defineField('lead', {
      type: 'richtext',
    }),
    defineField('image', {
      filetypes: [
        'images',
      ],
      type: 'asset',
    }),
    defineField('link', {
      type: 'multilink',
    }),
    defineField('label', {
      type: 'text',
    }),
  ],
});
