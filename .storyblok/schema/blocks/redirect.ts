import {
  defineBlock,
  defineField,
} from '@storyblok/schema';

export const redirectBlock = defineBlock({
  name: 'redirect',
  display_name: 'Redirect',
  is_root: false,
  is_nestable: true,
  fields: [
    defineField('source', {
      type: 'text',
    }),
    defineField('destination', {
      type: 'text',
    }),
    defineField('permanent', {
      default_value: true,
      type: 'boolean',
    }),
  ],
});
