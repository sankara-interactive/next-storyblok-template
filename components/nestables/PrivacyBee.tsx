import { createElement } from 'react'
import Script from 'next/script'
import { storyblokEditable, StoryblokBlockData } from '@storyblok/react'

type PrivacyBeeBlock = StoryblokBlockData & { website_id?: string }

export default function PrivacyBee({ block }: { block: PrivacyBeeBlock }) {
  return (
    <div {...storyblokEditable(block)}>
      <Script src="https://www.privacybee.ch/widget.js" strategy="afterInteractive" />
      {createElement('privacybee-widget', { 'website-id': block.website_id ?? '', lang: 'de' })}
    </div>
  )
}
