import { defineFieldPlugin } from '@storyblok/schema'
import { z } from 'zod'

export const metaFieldsFieldPlugin = defineFieldPlugin({
  fieldType: 'meta-fields',
  value: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
  }),
})
