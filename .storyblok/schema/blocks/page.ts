import {
  defineBlock,
  defineField,
} from '@storyblok/schema';

export const pageBlock = defineBlock({
  name: 'page',
  display_name: 'Page',
  is_root: true,
  is_nestable: false,
  fields: [
    defineField('body', {
      allow: [
        'hero_section',
        'text_section',
        'faq_section',
        'gallery_section',
      ],
      type: 'bloks',
    }),
    defineField('tab-seo', {
      display_name: 'SEO',
      keys: [
        'seo',
      ],
      type: 'tab',
    }),
    defineField('seo', {
      field_type: 'meta-fields',
      options: [],
      type: 'custom',
    }),
  ],
});
