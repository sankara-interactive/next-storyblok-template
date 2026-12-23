import type { BlockStoryblok } from '@storyblok-schema-types'
import { storyblokEditable } from '@storyblok/react'
import { GalleryCarousel } from './GallerySection.client'

export default function GallerySection({ block }: { block: BlockStoryblok<'gallery_section'> }) {
  /* Adapter boundary: CMS assets become plain serialisable props before the
     client component — no Storyblok types cross into the UI layer */
  const images = (block.images ?? [])
    .filter(asset => asset.filename)
    .map(asset => ({ src: asset.filename as string, alt: asset.alt ?? '' }))

  return (
    <section className="container mx-auto px-4 py-12" {...storyblokEditable(block)}>
      {block.headline && <h2 className="mb-4">{block.headline}</h2>}
      {images.length > 0 && <GalleryCarousel images={images} label={block.headline || 'Galerie'} />}
    </section>
  )
}
