import {
  defineBlock,
  defineField,
} from '@storyblok/schema';

export const faqSectionBlock = defineBlock({
  name: 'faq_section',
  display_name: 'FAQ Section',
  is_root: false,
  is_nestable: true,
  fields: [
    defineField('headline', {
      type: 'text',
    }),
    defineField('items', {
      allow: [
        'faq_item',
      ],
      type: 'bloks',
    }),
  ],
});
