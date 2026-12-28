import 'server-only'
import { unstable_cache } from 'next/cache'
import { draftMode } from 'next/headers'
import { DEFAULT_LOCALE, isPreview, LINKS_CACHE_TAG, STORYBLOK_CACHE_TAG, storyTag } from './config'
import { env } from './env'
import { apiClient } from './storyblok'
import { createApiClient } from '@storyblok/api-client'
import type { Schema } from '@/.storyblok/schema/schema'

export type SbLink = { slug: string; is_folder: boolean }

const isDev = env.NODE_ENV === 'development'

// The webhook is the primary invalidation; this bounds staleness when one is
// missed (Management API publishes send none).
const DATA_REVALIDATE = 3600

export function resolveVersion(isDraft: boolean): 'draft' | 'published' {
  return isDev || isPreview || isDraft ? 'draft' : 'published'
}

/** CDN `language` parameter for non-default locales; the default is the base content. */
export function resolveLanguage(locale?: string): string | undefined {
  return locale && locale !== DEFAULT_LOCALE ? locale : undefined
}

const previewClient = createApiClient({
  accessToken: env.STORYBLOK_PREVIEW_TOKEN,
  region: 'eu',
  inlineLinks: true,
  rateLimit: 3,
  retry: {
    limit: 10,
  },
}).withTypes<Schema>()

type ApiStory = NonNullable<Awaited<ReturnType<typeof previewClient.stories.get>>['data']>['story']
type StoryWithContent<T> = Omit<ApiStory, 'content'> & {
  content: T
}

function isBuildPhase(): boolean {
  return process.env.NEXT_PHASE === 'phase-production-build'
}

/** Exported for tests. */
export const buildMemoCache = new Map<string, Promise<unknown>>()

// Draft reads can't change mid-build, so share one fetch per key per worker;
// per-request otherwise, since the visual editor needs live drafts.
export function memoizeDuringBuild<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  if (!isBuildPhase()) return fetcher()
  const cached = buildMemoCache.get(key)
  if (cached) return cached as Promise<T>
  const promise = fetcher()
  buildMemoCache.set(key, promise)
  promise.catch(() => buildMemoCache.delete(key))
  return promise
}

function httpStatus(error: unknown): number | undefined {
  const e = error as { status?: number; response?: { status?: number } } | undefined
  return e?.status ?? e?.response?.status
}

// Retry network-level failures and exhausted 429s: one such throw kills a static
// build. 404s and other client errors pass through. Exported for tests.
export async function withTransientRetry<T>(fn: () => Promise<T>): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn()
    } catch (error) {
      const status = httpStatus(error)
      const transient = status === undefined || status === 429 || status >= 500
      if (!transient || attempt >= 4) throw error
      await new Promise(resolve => setTimeout(resolve, 500 * attempt))
    }
  }
}

// Per-slug wrap for per-story tags. `slug` and `language` stay arguments so they're
// in the cache key; the tag omits the language: one story holds all translations.
function fetchPublishedStory(slug: string, language?: string) {
  return unstable_cache(
    async (slug: string, language?: string) => {
      const { data, error } = await withTransientRetry(() =>
        apiClient.stories.get(slug, {
          query: {
            version: 'published',
            resolve_links: 'url',
            ...(language ? { language } : {}),
          },
        })
      )

      if (error || !data) throw error || new Error('Failed to fetch published story')

      return data.story
    },
    undefined,
    { tags: [STORYBLOK_CACHE_TAG, storyTag(slug)], revalidate: DATA_REVALIDATE }
  )(slug, language)
}

export async function getStory<T>(
  slug: string,
  locale?: string
): Promise<StoryWithContent<T> | null> {
  if (env.STORYBLOK_SKIP_FETCH) return null
  const { isEnabled: isDraft } = await draftMode()
  const version = resolveVersion(isDraft)
  const language = resolveLanguage(locale)
  try {
    if (version === 'draft') {
      const { data, error } = await memoizeDuringBuild(
        `storyblok-story-draft:${slug}:${language ?? 'default'}`,
        () =>
          withTransientRetry(async () => {
            const { data, error } = await previewClient.stories.get(slug, {
              query: {
                version: 'draft',
                resolve_links: 'url',
                cv: Date.now(),
                ...(language ? { language } : {}),
              },
            })
            return { data, error }
          })
      )

      if (error || !data) throw error || new Error('Failed to fetch draft story')

      return data.story as StoryWithContent<T>
    }

    return (await fetchPublishedStory(slug, language)) as StoryWithContent<T>
  } catch (error) {
    if (isStoryblokNotFound(error)) return null
    throw error
  }
}

export function isStoryblokNotFound(error: unknown): boolean {
  return httpStatus(error) === 404
}

const fetchLinks = unstable_cache(
  async () => {
    const { data, error } = await withTransientRetry(() =>
      apiClient.links.list({ query: { version: 'published' } })
    )

    if (error || !data) throw error

    return data.links
  },
  undefined,
  { tags: [STORYBLOK_CACHE_TAG, LINKS_CACHE_TAG], revalidate: DATA_REVALIDATE }
)

export async function getAllLinks(): Promise<Record<string, SbLink>> {
  if (env.STORYBLOK_SKIP_FETCH) return {}
  return fetchLinks()
}
