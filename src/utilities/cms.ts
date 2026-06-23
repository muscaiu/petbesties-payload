import type { Product } from '@/payload-types'

export const cmsURL = process.env.PAYLOAD_CMS_URL || 'http://10.0.0.13:3000'

export type CMSCategory = {
  id: string | number
  title?: string
  slug?: string
}

export type CMSProduct = Product & {
  categories?: CMSCategory[] | (string | number)[] | null
}

type PayloadListResponse<T> = {
  docs: T[]
  totalDocs: number
}

export function plainTextFromRichText(value: unknown): string | undefined {
  if (!value) return undefined
  if (typeof value === 'string') return value
  if (Array.isArray(value)) {
    return value.map(plainTextFromRichText).filter(Boolean).join(' ')
  }
  if (typeof value === 'object') {
    const node = value as { children?: unknown; root?: unknown; text?: unknown }
    if (typeof node.text === 'string') return node.text
    return plainTextFromRichText(node.children ?? node.root)
  }
  return undefined
}

function apiURL(pathname: string, params?: Record<string, string | number | boolean | undefined>) {
  const url = new URL(pathname, cmsURL)
  for (const [key, value] of Object.entries(params || {})) {
    if (value !== undefined) url.searchParams.set(key, String(value))
  }
  return url
}

async function fetchCMS<T>(url: URL): Promise<T> {
  const response = await fetch(url, {
    cache: 'no-store',
    headers: { Accept: 'application/json' },
  })

  if (!response.ok) {
    throw new Error(`CMS request failed: ${response.status} ${response.statusText} ${url.toString()}`)
  }

  return response.json() as Promise<T>
}

export async function fetchCategories(limit = 100) {
  return fetchCMS<PayloadListResponse<CMSCategory>>(
    apiURL('/api/categories', {
      depth: 0,
      limit,
      sort: 'title',
    }),
  )
}

export async function fetchPublishedProducts(limit = 100, depth = 2) {
  return fetchCMS<PayloadListResponse<CMSProduct>>(
    apiURL('/api/products', {
      depth,
      limit,
      sort: 'title',
      'where[_status][equals]': 'published',
    }),
  )
}

export async function fetchProductBySlug(slug: string, depth = 3) {
  const result = await fetchCMS<PayloadListResponse<CMSProduct>>(
    apiURL('/api/products', {
      depth,
      limit: 1,
      pagination: false,
      'where[and][0][slug][equals]': slug,
      'where[and][1][_status][equals]': 'published',
    }),
  )

  return result.docs?.[0] || null
}

export function productMatchesCategory(product: CMSProduct, category: string | string[] | undefined) {
  const categoryValue = Array.isArray(category) ? category[0] : category
  if (!categoryValue) return true

  const normalizedCategory = categoryValue.toLowerCase()

  return Boolean(
    product.categories?.some((item) => {
      if (typeof item === 'object') {
        return (
          String(item.id) === categoryValue ||
          item.slug === normalizedCategory ||
          item.title?.toLowerCase() === normalizedCategory
        )
      }
      return String(item) === categoryValue
    }),
  )
}

export function productMatchesSearch(product: CMSProduct, search: string | string[] | undefined) {
  const searchValue = Array.isArray(search) ? search[0] : search
  if (!searchValue) return true

  const haystack = [
    product.title,
    plainTextFromRichText(product.description),
    product.meta?.description,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

  return haystack.includes(searchValue.toLowerCase())
}
