import { storyblokEditable } from '@storyblok/react'
import { PageStoryblok } from '@storyblok-component-types'
import { StoryblokBlock } from '@/lib/storyblok'

export default function Page({ block }: { block: PageStoryblok }) {
  return (
    <main id="content" className="p-6" {...storyblokEditable(block )}>
      {block.body?.map(nestedBlock => (
        <StoryblokBlock block={nestedBlock} key={nestedBlock._uid} />
      ))}
    </main>
  )
}
