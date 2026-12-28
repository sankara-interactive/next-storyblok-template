import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  buildMemoCache,
  isStoryblokNotFound,
  memoizeDuringBuild,
  resolveVersion,
  withTransientRetry,
} from './storyblok-api'

const { get, list, draftMode } = vi.hoisted(() => ({
  get: vi.fn(),
  list: vi.fn(),
  draftMode: vi.fn(async () => ({ isEnabled: true })),
}))

vi.mock('next/headers', () => ({ draftMode }))
vi.mock('next/cache', () => ({ unstable_cache: (fn: unknown) => fn }))
vi.mock('@storyblok/api-client', () => ({
  createApiClient: vi.fn(() => {
    const client = {
      stories: { get },
      links: { list },
    }
    return { ...client, withTypes: vi.fn(() => client) }
  }),
}))

describe('resolveVersion', () => {
  it('returns draft when draft mode is on', () => {
    expect(resolveVersion(true)).toBe('draft')
  })
  it('returns published otherwise', () => {
    expect(resolveVersion(false)).toBe('published')
  })
})

describe('isStoryblokNotFound', () => {
  it('recognizes direct and response status codes', () => {
    expect(isStoryblokNotFound({ status: 404 })).toBe(true)
    expect(isStoryblokNotFound({ response: { status: 404 } })).toBe(true)
  })

  it('does not hide operational or unknown failures', () => {
    expect(isStoryblokNotFound({ status: 401 })).toBe(false)
    expect(isStoryblokNotFound(new Error('network unavailable'))).toBe(false)
    expect(isStoryblokNotFound(null)).toBe(false)
  })
})

// The point of the 404 narrowing: a CMS outage must not read as missing content.
describe('getStory failure semantics', () => {
  beforeEach(() => {
    vi.resetModules()
    get.mockReset()
    list.mockReset()
    draftMode.mockReset().mockResolvedValue({ isEnabled: true })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllEnvs()
  })

  it('returns null without contacting Storyblok when fetching is disabled', async () => {
    vi.stubEnv('STORYBLOK_SKIP_FETCH', 'true')
    const mod = await import('./storyblok-api')
    await expect(mod.getStory('home')).resolves.toBeNull()
    expect(get).not.toHaveBeenCalled()
    expect(draftMode).not.toHaveBeenCalled()
  })

  it('returns null for a genuine 404', async () => {
    get.mockRejectedValue({ status: 404 })
    const mod = await import('./storyblok-api')
    await expect(mod.getStory('missing')).resolves.toBeNull()
  })

  it('rethrows an operational failure instead of reporting it as missing', async () => {
    get.mockRejectedValue({ status: 401 })
    const mod = await import('./storyblok-api')
    await expect(mod.getStory('home')).rejects.toEqual({ status: 401 })
  })

  it('returns the story on success', async () => {
    get.mockResolvedValue({ data: { story: { name: 'Home' } } })
    const mod = await import('./storyblok-api')
    await expect(mod.getStory('home')).resolves.toEqual({ name: 'Home' })
  })

  it.each([true, false])('retries returned transient story errors (draft=%s)', async isDraft => {
    vi.useFakeTimers()
    draftMode.mockResolvedValue({ isEnabled: isDraft })
    get.mockResolvedValueOnce({ error: { status: 503 } }).mockResolvedValueOnce({
      data: { story: { name: 'Home' } },
    })
    const mod = await import('./storyblok-api')
    const result = mod.getStory('home')
    await vi.runAllTimersAsync()
    await expect(result).resolves.toEqual({ name: 'Home' })
    expect(get).toHaveBeenCalledTimes(2)
  })

  it.each([true, false])('does not retry a returned 404 (draft=%s)', async isDraft => {
    draftMode.mockResolvedValue({ isEnabled: isDraft })
    get.mockResolvedValue({ error: { status: 404 } })
    const mod = await import('./storyblok-api')
    await expect(mod.getStory('missing')).resolves.toBeNull()
    expect(get).toHaveBeenCalledTimes(1)
  })

  it('evicts a returned draft error from the build memo', async () => {
    vi.stubEnv('NEXT_PHASE', 'phase-production-build')
    get
      .mockResolvedValueOnce({ error: { status: 401 } })
      .mockResolvedValueOnce({ data: { story: { name: 'Home' } } })
    const mod = await import('./storyblok-api')
    await expect(mod.getStory('home')).rejects.toEqual({ status: 401 })
    await expect(mod.getStory('home')).resolves.toEqual({ name: 'Home' })
    expect(get).toHaveBeenCalledTimes(2)
  })

  it('retries returned transient links errors', async () => {
    vi.useFakeTimers()
    list
      .mockResolvedValueOnce({ error: { status: 429 } })
      .mockResolvedValueOnce({ data: { links: { home: { slug: 'home', is_folder: false } } } })
    const mod = await import('./storyblok-api')
    const result = mod.getAllLinks()
    await vi.runAllTimersAsync()
    await expect(result).resolves.toEqual({ home: { slug: 'home', is_folder: false } })
    expect(list).toHaveBeenCalledTimes(2)
  })
})

describe('withTransientRetry', () => {
  it('retries network-level failures and 429s until success', async () => {
    vi.useFakeTimers()
    const fn = vi
      .fn()
      .mockRejectedValueOnce(new Error('fetch failed'))
      .mockRejectedValueOnce({ status: 429 })
      .mockResolvedValue('ok')
    const promise = withTransientRetry(fn)
    await vi.runAllTimersAsync()
    await expect(promise).resolves.toBe('ok')
    expect(fn).toHaveBeenCalledTimes(3)
    vi.useRealTimers()
  })

  it('passes 404 through without retrying', async () => {
    const fn = vi.fn().mockRejectedValue({ status: 404 })
    await expect(withTransientRetry(fn)).rejects.toEqual({ status: 404 })
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('retries 5xx but gives up after 4 attempts', async () => {
    vi.useFakeTimers()
    const fn = vi.fn().mockRejectedValue({ response: { status: 502 } })
    const promise = withTransientRetry(fn)
    promise.catch(() => {}) // avoid unhandled rejection while timers run
    await vi.runAllTimersAsync()
    await expect(promise).rejects.toEqual({ response: { status: 502 } })
    expect(fn).toHaveBeenCalledTimes(4)
    vi.useRealTimers()
  })
})

describe('memoizeDuringBuild', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    buildMemoCache.clear()
  })

  it('outside the build phase, fetches fresh every call', async () => {
    vi.stubEnv('NEXT_PHASE', 'phase-production-server')
    let calls = 0
    const fetcher = async () => ++calls
    await memoizeDuringBuild('k', fetcher)
    await memoizeDuringBuild('k', fetcher)
    expect(calls).toBe(2)
  })

  it('inside the build phase, an identical key hits the network once', async () => {
    vi.stubEnv('NEXT_PHASE', 'phase-production-build')
    let calls = 0
    const fetcher = async () => ++calls
    const [a, b] = await Promise.all([
      memoizeDuringBuild('k', fetcher),
      memoizeDuringBuild('k', fetcher),
    ])
    expect(calls).toBe(1)
    expect(a).toBe(b)
  })

  it('inside the build phase, different keys do not share a memo entry', async () => {
    vi.stubEnv('NEXT_PHASE', 'phase-production-build')
    let calls = 0
    const fetcher = async () => ++calls
    await memoizeDuringBuild('k1', fetcher)
    await memoizeDuringBuild('k2', fetcher)
    expect(calls).toBe(2)
  })

  it('does not cache a rejected fetch — the next call retries', async () => {
    vi.stubEnv('NEXT_PHASE', 'phase-production-build')
    let calls = 0
    const fetcher = async () => {
      calls++
      if (calls === 1) throw new Error('transient')
      return 'ok'
    }
    await expect(memoizeDuringBuild('k', fetcher)).rejects.toThrow('transient')
    await expect(memoizeDuringBuild('k', fetcher)).resolves.toBe('ok')
    expect(calls).toBe(2)
  })
})

describe('resolveVersion env overrides', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('forces draft in development regardless of isDraft', async () => {
    vi.resetModules()
    vi.stubEnv('NODE_ENV', 'development')
    vi.stubEnv('NEXT_PUBLIC_STORYBLOK_TOKEN', 'test-token')
    const mod = await import('./storyblok-api')
    expect(mod.resolveVersion(false)).toBe('draft')
  })

  it('forces draft when MODE=preview regardless of isDraft', async () => {
    vi.resetModules()
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('MODE', 'preview')
    vi.stubEnv('SITE_URL', 'https://example.com')
    vi.stubEnv('SITE_NAME', 'Test')
    vi.stubEnv('NEXT_PUBLIC_STORYBLOK_TOKEN', 'test-token')
    const mod = await import('./storyblok-api')
    expect(mod.resolveVersion(false)).toBe('draft')
  })
})
