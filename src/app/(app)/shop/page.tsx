import { Grid } from '@/components/Grid'
import { ProductGridItem } from '@/components/ProductGridItem'
import { fetchPublishedProducts, productMatchesCategory, productMatchesSearch } from '@/utilities/cms'
import React from 'react'

export const metadata = {
  description: 'Search for products in the store.',
  title: 'Shop',
}

type SearchParams = { [key: string]: string | string[] | undefined }

type Props = {
  searchParams: Promise<SearchParams>
}

export default async function ShopPage({ searchParams }: Props) {
  const { q: searchValue, sort, category } = await searchParams
  const allProducts = await fetchPublishedProducts(100, 2)
  const docs = allProducts.docs
    .filter((product) => productMatchesSearch(product, searchValue))
    .filter((product) => productMatchesCategory(product, category))

  docs.sort((a, b) => {
    if (sort === 'priceInUSD') return (a.priceInUSD || 0) - (b.priceInUSD || 0)
    if (sort === '-priceInUSD') return (b.priceInUSD || 0) - (a.priceInUSD || 0)
    if (sort === '-createdAt') return String(b.createdAt).localeCompare(String(a.createdAt))
    return String(a.title || '').localeCompare(String(b.title || ''))
  })

  const products = { ...allProducts, docs, totalDocs: docs.length }

  const resultsText = products.docs.length > 1 ? 'results' : 'result'

  return (
    <div>
      {searchValue ? (
        <p className="mb-4">
          {products.docs?.length === 0
            ? 'There are no products that match '
            : `Showing ${products.docs.length} ${resultsText} for `}
          <span className="font-bold">&quot;{searchValue}&quot;</span>
        </p>
      ) : null}

      {!searchValue && products.docs?.length === 0 && (
        <p className="mb-4">No products found. Please try different filters.</p>
      )}

      {products?.docs.length > 0 ? (
        <Grid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.docs.map((product) => {
            return <ProductGridItem key={product.id} product={product} />
          })}
        </Grid>
      ) : null}
    </div>
  )
}
