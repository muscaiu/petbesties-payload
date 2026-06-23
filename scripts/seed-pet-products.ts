import 'dotenv/config'

import configPromise from '../src/payload.config'
import { getPayload } from 'payload'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const richText = (text: string) => ({
  root: {
    type: 'root',
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr' as const,
    children: [
      {
        type: 'paragraph',
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr' as const,
        children: [{ type: 'text', text, version: 1 }],
      },
    ],
  },
})

const categories = [
  { title: 'Dogs', slug: 'dogs' },
  { title: 'Cats', slug: 'cats' },
  { title: 'Birds', slug: 'birds' },
  { title: 'Fish', slug: 'fish' },
]

const products = [
  {
    title: 'Crunchy Dog Treat Mix',
    slug: 'crunchy-dog-treat-mix',
    category: 'dogs',
    priceInUSD: 890,
    inventory: 42,
    emoji: '🦴',
    bg: '#FFE4B8',
    accent: '#F97316',
    description: 'Training-size chicken and pumpkin bites for good dogs and even better besties.',
  },
  {
    title: 'Adventure Dog Harness',
    slug: 'adventure-dog-harness',
    category: 'dogs',
    priceInUSD: 2200,
    inventory: 18,
    emoji: '🦮',
    bg: '#D9F99D',
    accent: '#65A30D',
    description: 'A padded adjustable harness for walks, park days, and safe everyday exploring.',
  },
  {
    title: 'Cloud Nap Cat Bed',
    slug: 'cloud-nap-cat-bed',
    category: 'cats',
    priceInUSD: 3400,
    inventory: 15,
    emoji: '🛏️',
    bg: '#FBCFE8',
    accent: '#DB2777',
    description: 'A soft donut bed for cats who believe every room in the house belongs to them.',
  },
  {
    title: 'Feather Chase Cat Wand',
    slug: 'feather-chase-cat-wand',
    category: 'cats',
    priceInUSD: 1250,
    inventory: 35,
    emoji: '🪶',
    bg: '#E9D5FF',
    accent: '#9333EA',
    description: 'A bouncy feather wand made for zoomies, jumps, and five-minute hunter mode.',
  },
  {
    title: 'Tropical Fish Flakes',
    slug: 'tropical-fish-flakes',
    category: 'fish',
    priceInUSD: 650,
    inventory: 60,
    emoji: '🐟',
    bg: '#BAE6FD',
    accent: '#0284C7',
    description: 'Bright, clean everyday flakes for colorful tropical fish and clear happy tanks.',
  },
  {
    title: 'Parrot Snack Bells',
    slug: 'parrot-snack-bells',
    category: 'birds',
    priceInUSD: 990,
    inventory: 24,
    emoji: '🦜',
    bg: '#FEF08A',
    accent: '#CA8A04',
    description: 'Crunchy seed-and-fruit bells for curious birds who like their treats playful.',
  },
]

function svgFor(product: (typeof products)[number]) {
  const safeTitle = product.title.replace(/&/g, '&amp;')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 1200 1200">
  <rect width="1200" height="1200" rx="120" fill="${product.bg}"/>
  <circle cx="1000" cy="180" r="170" fill="${product.accent}" opacity="0.18"/>
  <circle cx="180" cy="1040" r="220" fill="${product.accent}" opacity="0.14"/>
  <text x="600" y="520" text-anchor="middle" font-size="250" font-family="Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif">${product.emoji}</text>
  <text x="600" y="720" text-anchor="middle" font-size="74" font-family="Arial, sans-serif" font-weight="800" fill="#111827">${safeTitle}</text>
  <text x="600" y="820" text-anchor="middle" font-size="42" font-family="Arial, sans-serif" font-weight="700" fill="${product.accent}">BESTIES PICK</text>
</svg>`
}

async function upsertBySlug(payload: any, collection: string, slug: string, data: any) {
  const found = await payload.find({ collection, where: { slug: { equals: slug } }, limit: 1, overrideAccess: true })
  if (found.docs[0]) {
    return payload.update({ collection, id: found.docs[0].id, data, overrideAccess: true })
  }
  return payload.create({ collection, data: { ...data, slug }, overrideAccess: true })
}

async function main() {
  const payload = await getPayload({ config: configPromise })
  const tmpDir = path.resolve(process.cwd(), '.tmp-seed-media')
  await mkdir(tmpDir, { recursive: true })

  const categoryDocs: Record<string, any> = {}
  for (const category of categories) {
    categoryDocs[category.slug] = await upsertBySlug(payload, 'categories', category.slug, {
      title: category.title,
      slug: category.slug,
    })
  }

  const createdOrUpdated: string[] = []
  for (const product of products) {
    const filename = `${product.slug}.svg`
    const filePath = path.join(tmpDir, filename)
    await writeFile(filePath, svgFor(product), 'utf8')

    const existingMedia = await payload.find({
      collection: 'media',
      where: { filename: { equals: filename } },
      limit: 1,
      overrideAccess: true,
    })

    let media = existingMedia.docs[0]
    if (!media) {
      media = await payload.create({
        collection: 'media',
        data: { alt: product.title },
        filePath,
        overrideAccess: true,
      })
    } else {
      media = await payload.update({
        collection: 'media',
        id: media.id,
        data: { alt: product.title },
        overrideAccess: true,
      })
    }

    await upsertBySlug(payload, 'products', product.slug, {
      title: product.title,
      slug: product.slug,
      generateSlug: false,
      description: richText(product.description),
      gallery: [{ image: media.id }],
      categories: [categoryDocs[product.category].id],
      inventory: product.inventory,
      enableVariants: false,
      priceInUSDEnabled: true,
      priceInUSD: product.priceInUSD,
      meta: {
        title: product.title,
        description: product.description,
        image: media.id,
      },
      _status: 'published',
    })
    createdOrUpdated.push(product.title)
  }

  const result = await payload.find({ collection: 'products', limit: 20, overrideAccess: true, sort: 'title' })
  console.log(`Seeded ${createdOrUpdated.length} pet products.`)
  console.log(`Products now in CMS: ${result.totalDocs}`)
  for (const doc of result.docs) {
    console.log(`- ${doc.title} /products/${doc.slug}`)
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
