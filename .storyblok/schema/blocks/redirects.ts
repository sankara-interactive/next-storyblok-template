import {
  defineBlock,
  defineField,
} from '@storyblok/schema';

export const redirectsBlock = defineBlock({
  name: 'redirects',
  display_name: 'Redirects',
  is_root: true,
  is_nestable: false,
  fields: [
    defineField('entries', {
      allow: [
        'redirect',
      ],
      type: 'bloks',
    }),
  ],
});
