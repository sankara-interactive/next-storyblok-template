import { createApiClient } from '@storyblok/api-client'
import { createInterface } from 'node:readline/promises'
import { stdin, stdout } from 'node:process'

// Usage: set -a; source .env; set +a; node scripts/find-unused-assets.mjs
// Blind spots: datasources, presets, hardcoded URLs and older story versions.

const space = process.env.STORYBLOK_SPACE_ID
const managementToken = process.env.STORYBLOK_MANAGEMENT_TOKEN
const previewToken = process.env.STORYBLOK_PREVIEW_TOKEN

if (!space || !managementToken || !previewToken) {
  console.error('Missing env — source .env first (see usage in this file).')
  process.exit(1)
}

async function allAssets() {
  const assets = []
  for (let page = 1; ; page++) {
    const response = await fetch(
      `https://api.storyblok.com/v1/spaces/${space}/assets?per_page=100&page=${page}`,
      { headers: { Authorization: managementToken } }
    )
    if (!response.ok) {
      throw new Error(`Failed to fetch assets: ${response.status} ${response.statusText}`)
    }
    const data = await response.json()
    assets.push(...data.assets)
    if (data.assets.length < 100) return assets
    await new Promise(resolve => setTimeout(resolve, 400))
  }
}

const apiClient = createApiClient({
  accessToken: previewToken,
  region: 'eu',
})

async function storyCorpus(version) {
  const chunks = []
  for (let page = 1; ; page++) {
    const { data, error } = await apiClient.stories.list({
      query: {
        version,
        per_page: 25,
        page,
      },
    })
    if (error || !data) throw error || new Error('Failed to fetch stories')
    chunks.push(JSON.stringify(data))
    if (data.stories.length < 25) return chunks.join('')
    await new Promise(resolve => setTimeout(resolve, 400))
  }
}

// The last three path segments (<dimensions>/<hash>/<name>) are unique per
// asset — plain filenames would collide across re-uploads.
function referenceKey(filename) {
  return filename.split('/').slice(-3).join('/')
}

const [assets, published, draft] = await Promise.all([
  allAssets(),
  storyCorpus('published'),
  storyCorpus('draft'),
])
const corpus = published + draft

const unused = assets.filter(
  asset => asset.filename && !corpus.includes(referenceKey(asset.filename))
)

for (const asset of unused) {
  console.log(`${asset.id} ${asset.created_at} ${asset.filename}`)
}

console.log(`${assets.length} assets, ${unused.length} unreferenced (published + draft):\n`)

if (unused.length === 0) {
  process.exit(0)
}

const rl = createInterface({ input: stdin, output: stdout })
const answer = (await rl.question('Delete all unused assets? (yes/no)')).trim().toLowerCase()
rl.close()

if (answer !== 'yes') {
  console.log('No assets deleted.')
  process.exit(0)
}

for (const asset of unused) {
  try {
    const response = await fetch(
      `https://api.storyblok.com/v1/spaces/${space}/assets/${asset.id}`,
      {
        method: 'DELETE',
        headers: { Authorization: managementToken },
      }
    )
    if (!response.ok) {
      throw new Error(`Failed to delete asset: ${response.status} ${response.statusText}`)
    }
    console.log(`Deleted asset ${asset.id}`)
  } catch (error) {
    console.error(`Error deleting asset ${asset.id}:`, error)
  }
}
