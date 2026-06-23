'use client'
import React, { useCallback, useMemo } from 'react'

import type { CMSCategory } from '@/utilities/cms'
import { usePathname, useSearchParams, useRouter } from 'next/navigation'
import clsx from 'clsx'

type Props = {
  category: CMSCategory
}

export const CategoryItem: React.FC<Props> = ({ category }) => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const isActive = useMemo(() => {
    return searchParams.get('category') === String(category.id)
  }, [category.id, searchParams])

  const setQuery = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString())

    if (isActive) {
      params.delete('category')
    } else {
      params.set('category', String(category.id))
    }

    const newParams = params.toString()

    router.push(newParams ? `${pathname}?${newParams}` : pathname)
  }, [category.id, isActive, pathname, router, searchParams])

  return (
    <button
      onClick={() => setQuery()}
      className={clsx('rounded-full px-3 py-1 text-sm font-black transition hover:cursor-pointer hover:bg-[#ffcf4a]', {
        'bg-[#ffcf4a] underline decoration-[#fd6f4f] decoration-4 underline-offset-4': isActive,
      })}
    >
      {category.title}
    </button>
  )
}
