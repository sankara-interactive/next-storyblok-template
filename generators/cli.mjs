#!/usr/bin/env node

import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const repoRoot = path.resolve(import.meta.dirname, '..')

const toPascalCase = name =>
  name
    .split(/[_-]/)
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join('')

async function loadSchema() {
  const arg = process.argv[2]
  if (arg) {
    return JSON.parse(fs.readFileSync(path.resolve(repoRoot, arg), 'utf8'))
  }

  const schemaPath = path.join(repoRoot, '.storyblok', 'schema', 'schema.ts')
  const { schema } = await import(pathToFileURL(schemaPath).href)
  return Object.values(schema.blocks).map(block => ({
    name: block.name,
    is_nestable: block.is_nestable,
    schema: Object.fromEntries(block.fields.map(field => [field.name, field])),
  }))
}

const schema = await loadSchema()

// Treat assets as videos only when Storyblok explicitly marks them as video files.
const isImageAsset = field => field.type === 'asset' && !field.filetypes?.includes('videos')

const isHeadline = field =>
  field.name === 'headline' && (field.type === 'text' || field.type === 'textarea')

const generateContent = componentSchema => {
  const fields = Object.entries(componentSchema.schema).map(([key, value]) => ({
    name: key,
    type: value.type,
    required: !!value.required,
    filetypes: value.filetypes,
  }))
  return fields
    .map(field => {
      const f = `block.${field.name}`
      switch (field.type) {
        case 'text':
        case 'textarea': {
          const element = isHeadline(field) ? `<h2>{${f}}</h2>` : `<p>{${f}}</p>`
          return field.required ? element : `{${f} && ${element}}`
        }
        case 'richtext':
          return `{${f} && <RichTextRenderer text={${f}} className="sankara-richtext" />}`
        case 'asset':
          if (!isImageAsset(field)) {
            return `{${f}?.filename && (
            <video controls>
              <source src={${f}.filename} type="video/mp4" />
            </video>
          )}`
          }
          return `{${f}?.filename && (
            <div className="relative aspect-square">
              <Image src={${f}.filename} alt={${f}.alt ?? ''} fill className="object-cover" />
            </div>
          )}`
        case 'multilink':
        case 'link':
          return `{hasLink(${f}) && <SbLink link={${f}}>{/* label */}</SbLink>}`
        case 'bloks':
          return `{${f}?.map(nestedBlock => (
            <StoryblokBlock block={nestedBlock} key={nestedBlock._uid} />
          ))}`
        case 'tab':
        case 'section':
        case 'custom':
          return null // UI grouping / plugin fields — nothing to render
        default:
          return field.required ? `<div>{${f}}</div>` : `{${f} && <div>{${f}}</div>}`
      }
    })
    .filter(Boolean)
}
schema.forEach(componentSchema => {
  const componentName = toPascalCase(componentSchema.name)
  const fields = Object.entries(componentSchema.schema).map(([name, value]) => ({ name, ...value }))
  const fieldTypes = new Set(fields.map(f => f.type))
  const hasImage = fields.some(isImageAsset)

  const filePath = path.join(
    repoRoot,
    componentSchema.is_nestable
      ? `components/nestables/${componentName}.tsx`
      : `components/content_types/${componentName}.tsx`
  )
  fs.mkdirSync(path.dirname(filePath), { recursive: true })

  if (fs.existsSync(filePath)) {
    console.log(`⏭️ File ${componentName}.tsx already exists at ${filePath}. Skipping.`)
    return
  }

  const imports = [
    `import { storyblokEditable } from '@storyblok/react'`,
    fieldTypes.has('bloks') && `import { StoryblokBlock } from '@/lib/storyblok'`,
    `import type { BlockStoryblok } from '@storyblok-schema-types'`,
    hasImage && `import Image from 'next/image'`,
    fieldTypes.has('richtext') &&
      `import { RichTextRenderer } from '@/components/helpers/RichTextRenderer'`,
    (fieldTypes.has('multilink') || fieldTypes.has('link')) &&
      `import { SbLink } from '@/components/helpers/SbLink'\nimport { hasLink } from '@/lib/getHref'`,
  ].filter(Boolean)

  const component = `${imports.join('\n')}

export default function ${componentName}({ block }: { block: BlockStoryblok<'${componentSchema.name}'> }) {
  return (
    <section {...storyblokEditable(block)}>
      <div>
        ${generateContent(componentSchema).join('\n        ')}
      </div>
    </section>
  )
}
`
  fs.writeFileSync(filePath, component)
  console.log(`✅ File ${componentName}.tsx created at ${filePath}`)
})
