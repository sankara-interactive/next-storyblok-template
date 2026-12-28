import type { BlockStoryblok } from '@storyblok-schema-types'
import { expectTypeOf, it } from 'vitest'

it('infers field and nested block types from the committed schema', () => {
  expectTypeOf<BlockStoryblok<'hero_section'>['headline']>().toEqualTypeOf<string>()
  expectTypeOf<NonNullable<BlockStoryblok<'page'>['body']>[number]['component']>().toEqualTypeOf<
    'hero_section' | 'text_section' | 'faq_section' | 'gallery_section'
  >()
  expectTypeOf<NonNullable<BlockStoryblok<'page'>['seo']>>().toEqualTypeOf<{
    _uid?: string
    title?: string
    description?: string
  }>()
})
