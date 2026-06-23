import type { CMSCategory } from '@/utilities/cms'
import type { Product, Variant } from '@/payload-types'

import Link from 'next/link'
import React from 'react'
import clsx from 'clsx'
import { Media } from '@/components/Media'
import { Price } from '@/components/Price'

type Props = {
  product: Partial<Product> & { categories?: CMSCategory[] | (string | number)[] | null }
}

function categoryEmoji(product: Props['product']) {
  const firstCategory = Array.isArray(product.categories) ? product.categories[0] : undefined
  const label =
    typeof firstCategory === 'object'
      ? String(firstCategory.slug || firstCategory.title || '')
      : String(firstCategory || '')

  if (/dog/i.test(label)) return '🐶'
  if (/cat/i.test(label)) return '🐱'
  if (/bird|parrot/i.test(label)) return '🦜'
  if (/fish/i.test(label)) return '🐠'
  return '🐾'
}

export const ProductGridItem: React.FC<Props> = ({ product }) => {
  const { gallery, priceInUSD, title } = product

  let price = priceInUSD

  const variants = product.variants?.docs

  if (variants && variants.length > 0) {
    const variant = variants[0]
    if (
      variant &&
      typeof variant === 'object' &&
      variant?.priceInUSD &&
      typeof variant.priceInUSD === 'number'
    ) {
      price = variant.priceInUSD
    }
  }

  const image =
    gallery?.[0]?.image && typeof gallery[0]?.image !== 'string' ? gallery[0]?.image : false

  return (
    <Link
      className="group relative inline-block h-full w-full rounded-[2rem] border-4 border-[#21312a] bg-white p-4 shadow-[6px_6px_0_#21312a] transition hover:-translate-y-1"
      href={`/products/${product.slug}`}
    >
      {image ? (
        <Media
          className={clsx('relative aspect-square overflow-hidden rounded-[1.5rem] bg-[#fff1c7]')}
          height={80}
          imgClassName={clsx('h-full w-full object-cover rounded-[1.5rem]', {
            'transition duration-300 ease-in-out group-hover:scale-105': true,
          })}
          resource={image}
          width={80}
        />
      ) : (
        <div className="grid aspect-square place-items-center rounded-[1.5rem] bg-[#fff1c7] text-7xl transition group-hover:scale-[1.02]">
          <span className="transition group-hover:rotate-6">{categoryEmoji(product)}</span>
        </div>
      )}

      <div className="mt-4 flex items-start justify-between gap-3 text-[#21312a]">
        <div className="font-black leading-tight tracking-[-0.03em]">{title}</div>

        {typeof price === 'number' && (
          <div className="shrink-0 rounded-full border-2 border-[#21312a] bg-[#ffcf4a] px-3 py-1 text-sm font-black shadow-[3px_3px_0_#21312a]">
            <Price amount={price} />
          </div>
        )}
      </div>
    </Link>
  )
}
