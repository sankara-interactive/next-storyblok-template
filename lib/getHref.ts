import type { MultilinkFieldValue } from '@storyblok/schema'

type StoryLink = {
  full_slug: string
  id: number
  name: string
  slug: string
  url: string
  uuid: string
}

/** The root story is `home` in Storyblok but `/` on the site; `about/home` is not. */
function storyPath(slug: string): string {
  const normalized = slug.replace(/\/+$/, '')
  return normalized === 'home' ? '' : `/${normalized}`
}

/** A multilink an editor set and then cleared stays an object with empty fields. */
export function hasLink(link?: MultilinkFieldValue | null): link is MultilinkFieldValue {
  return Boolean(
    link && (link.id || link.url || link.cached_url || ('email' in link && link.email))
  )
}

export function getHref(link: MultilinkFieldValue): string {
  const anchor = link.linktype === 'story' && link.anchor ? `#${link.anchor}` : ''

  switch (link.linktype) {
    case 'story': {
      const slug =
        link.story && typeof link.story === 'object'
          ? (link.story as StoryLink).full_slug
          : (link.cached_url ?? '')
      // Add `/` before the anchor so the root story does not become a bare `#cta`.
      const path = storyPath(slug) || '/'
      return `${path}${anchor}`
    }
    case 'url':
    case 'asset':
      return link.url
    case 'email':
      return `mailto:${link.email}`
    default:
      // The union is exhaustive, but linktype comes from the CMS unvalidated.
      console.warn(`Unknown link type: ${(link as MultilinkFieldValue).linktype}`)
      return ''
  }
}
