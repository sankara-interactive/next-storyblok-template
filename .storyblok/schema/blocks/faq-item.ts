import {
  defineBlock,
  defineField,
} from '@storyblok/schema';

export const faqItemBlock = defineBlock({
  name: 'faq_item',
  display_name: 'FAQ Item',
  is_root: false,
  is_nestable: true,
  fields: [
    defineField('question', {
      type: 'text',
    }),
    defineField('answer', {
      type: 'richtext',
    }),
  ],
});
