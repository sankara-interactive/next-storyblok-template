import {
  defineBlock,
  defineField,
} from '@storyblok/schema';

export const featureBlock = defineBlock({
  name: 'feature',
  is_root: false,
  is_nestable: true,
  fields: [
    defineField('name', {
      type: 'text',
    }),
  ],
});
