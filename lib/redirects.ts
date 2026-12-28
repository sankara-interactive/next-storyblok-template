import 'server-only'
import type { Block } from '@/.storyblok/schema/schema'
import { DATA_PREFIX } from './config'
import { getStory } from './storyblok-api'

export type RedirectEntry = {
  source: string
  destination: string
  permanent: boolean
}

/** Normalize editor-entered paths so leading and trailing slashes are equivalent. */
function normalize(path: string): string {
  const withLeading = path.startsWith('/') ? path : `/${path}`
  return withLeading.length > 1 ? withLeading.replace(/\/+$/, '') : withLeading
}

export function toRedirectEntries(entries: unknown): RedirectEntry[] {
  if (!Array.isArray(entries)) return []
  return entries.flatMap(entry => {
    if (!entry || typeof entry.source !== 'string' || typeof entry.destination !== 'string') {
      return []
    }
    const source = entry.source.trim()
    const destination = entry.destination.trim()
    // Reject empty values to avoid claiming `/` or redirecting to the current URL.
    if (!source || !destination) return []
    return [{ source: normalize(source), destination, permanent: entry.permanent !== false }]
  })
}

export function findRedirect(entries: RedirectEntry[], pathname: string): RedirectEntry | null {
  const target = normalize(pathname)
  return entries.find(entry => entry.source === target) ?? null
}

/** Read at the 404 boundary only, so live pages never pay for the lookup. */
export async function getRedirects(): Promise<RedirectEntry[]> {
  const story = await getStory<Block<'redirects'>>(`${DATA_PREFIX}/redirects`)
  return toRedirectEntries(story?.content?.entries)
}
