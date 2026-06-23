import type { Media, Product } from '@/payload-types'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { GridTileImage } from '@/components/Grid/tile'
import { Gallery } from '@/components/product/Gallery'
import { ProductDescription } from '@/components/product/ProductDescription'
import { Cart } from '@/components/Cart'
import { fetchProductBySlug, plainTextFromRichText } from '@/utilities/cms'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React, { Suspense } from 'react'
import { Metadata } from 'next'

type Args = {
  params: Promise<{
    slug: string
  }>
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params
  const product = await queryProductBySlug({ slug })

  if (!product) return notFound()

  const gallery = product.gallery?.filter((item) => typeof item.image === 'object') || []

  const metaImage = typeof product.meta?.image === 'object' ? product.meta?.image : undefined
  const canIndex = product._status === 'published'

  const seoImage = metaImage || (gallery.length ? (gallery[0]?.image as Media) : undefined)

  return {
    description: plainTextFromRichText(product.description) || product.meta?.description || '',
    openGraph: seoImage?.url
      ? {
          images: [
            {
              alt: seoImage?.alt,
              height: seoImage.height!,
              url: seoImage?.url,
              width: seoImage.width!,
            },
          ],
        }
      : null,
    robots: {
      follow: canIndex,
      googleBot: {
        follow: canIndex,
        index: canIndex,
      },
      index: canIndex,
    },
    title: product.meta?.title || product.title,
  }
}

export default async function ProductPage({ params }: Args) {
  const { slug } = await params
  const product = await queryProductBySlug({ slug })

  if (!product) return notFound()

  const gallery =
    product.gallery
      ?.filter((item) => typeof item.image === 'object')
      .map((item) => ({
        ...item,
        image: item.image as Media,
      })) || []

  const metaImage = typeof product.meta?.image === 'object' ? product.meta?.image : undefined
  const hasStock = product.enableVariants
    ? product?.variants?.docs?.some((variant) => {
        if (typeof variant !== 'object') return false
        return variant.inventory && variant?.inventory > 0
      })
    : product.inventory! > 0

  let price = product.priceInUSD

  if (product.enableVariants && product?.variants?.docs?.length) {
    price = product?.variants?.docs?.reduce((acc, variant) => {
      if (typeof variant === 'object' && variant?.priceInUSD && acc && variant?.priceInUSD > acc) {
        return variant.priceInUSD
      }
      return acc
    }, price)
  }

  const productJsonLd = {
    name: product.title,
    '@context': 'https://schema.org',
    '@type': 'Product',
    description: plainTextFromRichText(product.description) || product.meta?.description,
    image: metaImage?.url,
    offers: {
      '@type': 'AggregateOffer',
      availability: hasStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      price: price,
      priceCurrency: 'usd',
    },
  }

  const relatedProducts =
    product.relatedProducts?.filter((relatedProduct) => typeof relatedProduct === 'object') ?? []

  return (
    <React.Fragment>
      <script
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd),
        }}
        type="application/ld+json"
      />
      <div className="min-h-screen bg-[#fff8ed] text-[#21312a]">
        <div className="bg-[#fd6f4f] px-4 py-3 text-center text-sm font-black uppercase tracking-[0.2em] text-white">
          Free shipping on orders over €49 — treats, toys, beds & bestie-approved essentials
        </div>

        <header className="sticky top-0 z-30 border-b-4 border-[#21312a] bg-[#fff8ed]/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-5 md:flex-row md:items-center md:justify-between">
            <Link className="group flex items-center gap-3" href="/">
              <span className="grid size-14 place-items-center rounded-full border-4 border-[#21312a] bg-[#ffcf4a] text-3xl shadow-[5px_5px_0_#21312a] transition group-hover:-translate-y-0.5">
                🐾
              </span>
              <span>
                <span className="block text-3xl font-black tracking-tight">BESTIES</span>
                <span className="block text-sm font-bold uppercase tracking-[0.25em] text-[#fd6f4f]">
                  A pet&apos;s favorite place
                </span>
              </span>
            </Link>

            <nav className="flex flex-wrap items-center gap-3 text-sm font-black uppercase tracking-wider">
              <Link className="rounded-full border-2 border-[#21312a] bg-white px-4 py-2 shadow-[3px_3px_0_#21312a] transition hover:-translate-y-0.5 hover:bg-[#ffcf4a]" href="/">
                Home
              </Link>
              <Link className="rounded-full border-2 border-[#21312a] bg-[#ffcf4a] px-4 py-2 shadow-[3px_3px_0_#21312a] transition hover:-translate-y-0.5" href="/shop">
                Shop All
              </Link>
              <Cart />
            </nav>
          </div>
        </header>

        <main className="container py-10 md:py-14">
          <Link
            className="mb-6 inline-flex rounded-full border-2 border-[#21312a] bg-white px-4 py-2 text-sm font-black uppercase tracking-wider shadow-[3px_3px_0_#21312a] transition hover:-translate-y-0.5 hover:bg-[#ffcf4a]"
            href="/shop"
          >
            ← All products
          </Link>

          <div className="flex flex-col gap-10 rounded-[2rem] border-4 border-[#21312a] bg-white p-5 shadow-[10px_10px_0_#21312a] md:p-8 lg:flex-row lg:gap-10">
            <div className="h-full w-full basis-full lg:basis-1/2">
              <Suspense
                fallback={
                  <div className="relative aspect-square h-full max-h-[550px] w-full overflow-hidden rounded-[2rem] bg-[#fff1c7]" />
                }
              >
                {Boolean(gallery?.length) && <Gallery gallery={gallery} />}
              </Suspense>
            </div>

            <div className="basis-full rounded-[2rem] bg-[#fff8ed] p-5 lg:basis-1/2 lg:p-7">
              <ProductDescription product={product} />
            </div>
          </div>
        </main>
      </div>

      {product.layout?.length ? <RenderBlocks blocks={product.layout} /> : <></>}

      {relatedProducts.length ? (
        <div className="container">
          <RelatedProducts products={relatedProducts as Product[]} />
        </div>
      ) : (
        <></>
      )}
    </React.Fragment>
  )
}

function RelatedProducts({ products }: { products: Product[] }) {
  if (!products.length) return null

  return (
    <div className="py-8">
      <h2 className="mb-4 text-2xl font-bold">Related Products</h2>
      <ul className="flex w-full gap-4 overflow-x-auto pt-1">
        {products.map((product) => (
          <li
            className="aspect-square w-full flex-none min-[475px]:w-1/2 sm:w-1/3 md:w-1/4 lg:w-1/5"
            key={product.id}
          >
            <Link className="relative h-full w-full" href={`/products/${product.slug}`}>
              <GridTileImage
                label={{
                  amount: product.priceInUSD!,
                  title: product.title,
                }}
                media={product.meta?.image as Media}
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

const queryProductBySlug = async ({ slug }: { slug: string }) => {
  return fetchProductBySlug(slug, 3)
}
