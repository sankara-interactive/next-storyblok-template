import {
  defineBlock,
  defineField,
} from '@storyblok/schema';

export const gallerySectionBlock = defineBlock({
  name: 'gallery_section',
  display_name: 'Gallery Section',
  is_root: false,
  is_nestable: true,
  fields: [
    defineField('headline', {
      type: 'text',
    }),
    defineField('images', {
      filetypes: [
        'images',
      ],
      type: 'multiasset',
    }),
  ],
});
