import { defineField } from '@storyblok/schema'

export const headlineSchema = defineField('headline', {
  type: 'text',
  display_name: 'Überschrift',
})

export const eyebrowSchema = defineField('eyebrow', {
  type: 'text',
})
