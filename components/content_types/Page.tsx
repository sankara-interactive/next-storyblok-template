import { storyblokEditable } from '@storyblok/react'
import type { BlockStoryblok } from '@storyblok-schema-types'
import { StoryblokBlock } from '@/lib/storyblok'

export default function Page({ block }: { block: BlockStoryblok<'page'> }) {
  return (
    <main id="content" className="p-6" {...storyblokEditable(block )}>
      {block.body?.map(nestedBlock => (
        <StoryblokBlock block={nestedBlock} key={nestedBlock._uid} />
      ))}
    </main>
  )
}
