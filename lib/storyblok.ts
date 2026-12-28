import { env } from './env'
import type { Schema } from '@/.storyblok/schema/schema'
import page from '@/components/content_types/Page'
import faq_item from '@/components/nestables/FaqItem'
import faq_section from '@/components/nestables/FaqSection'
import gallery_section from '@/components/nestables/GallerySection'
import hero_section from '@/components/nestables/HeroSection'
import privacy_bee from '@/components/nestables/PrivacyBee'
import text_section from '@/components/nestables/TextSection'
import { createApiClient } from '@storyblok/api-client'
import { defineStoryblokBlocks, type DefineStoryblokBlocksOptions } from '@storyblok/react'

export const apiClient = createApiClient({
  accessToken: env.NEXT_PUBLIC_STORYBLOK_TOKEN,
  region: 'eu',
  inlineLinks: true,
}).withTypes<Schema>()

export const previewClient = createApiClient({
  accessToken: env.STORYBLOK_PREVIEW_TOKEN,
  region: 'eu',
  inlineLinks: true,
  rateLimit: 3,
  retry: {
    limit: 10,
  },
}).withTypes<Schema>()

export const components = {
  page,
  faq_item,
  faq_section,
  gallery_section,
  hero_section,
  privacy_bee,
  text_section,
} satisfies DefineStoryblokBlocksOptions['components']

export const { StoryblokBlock } = defineStoryblokBlocks(() => ({
  components,
}))
