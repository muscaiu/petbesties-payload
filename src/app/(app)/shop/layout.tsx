import { Categories } from '@/components/layout/search/Categories'
import { FilterList } from '@/components/layout/search/filter'
import { sorting } from '@/lib/constants'
import { Search } from '@/components/Search'
import { Cart } from '@/components/Cart'
import React, { Suspense } from 'react'

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={null}>
      <div className="min-h-screen bg-[#fff8ed] text-[#21312a]">
        <div className="bg-[#fd6f4f] px-4 py-3 text-center text-sm font-black uppercase tracking-[0.2em] text-white">
          Free shipping on orders over €49 — treats, toys, beds & bestie-approved essentials
        </div>

        <header className="sticky top-0 z-30 border-b-4 border-[#21312a] bg-[#fff8ed]/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-5 md:flex-row md:items-center md:justify-between">
            <a className="group flex items-center gap-3" href="/">
              <span className="grid size-14 place-items-center rounded-full border-4 border-[#21312a] bg-[#ffcf4a] text-3xl shadow-[5px_5px_0_#21312a] transition group-hover:-translate-y-0.5">
                🐾
              </span>
              <span>
                <span className="block text-3xl font-black tracking-tight">BESTIES</span>
                <span className="block text-sm font-bold uppercase tracking-[0.25em] text-[#fd6f4f]">
                  A pet&apos;s favorite place
                </span>
              </span>
            </a>

            <nav className="flex flex-wrap items-center gap-3 text-sm font-black uppercase tracking-wider">
              <a className="rounded-full border-2 border-[#21312a] bg-white px-4 py-2 shadow-[3px_3px_0_#21312a] transition hover:-translate-y-0.5 hover:bg-[#ffcf4a]" href="/">
                Home
              </a>
              <a className="rounded-full border-2 border-[#21312a] bg-[#ffcf4a] px-4 py-2 shadow-[3px_3px_0_#21312a] transition hover:-translate-y-0.5" href="/shop">
                Shop All
              </a>
              <Cart />
            </nav>
          </div>
        </header>

        <main className="container flex flex-col gap-8 py-12 md:py-16">
          <div className="rounded-[2rem] border-4 border-[#21312a] bg-white p-5 shadow-[8px_8px_0_#21312a]">
            <Search />
          </div>

          <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:gap-6">
            <aside className="w-full flex-none rounded-[2rem] border-4 border-[#21312a] bg-white p-5 shadow-[8px_8px_0_#21312a] md:basis-1/5">
              <div className="flex flex-col gap-6">
                <Categories />
                <FilterList list={sorting} title="Sort by" />
              </div>
            </aside>
            <section className="min-h-screen w-full rounded-[2rem] border-4 border-[#21312a] bg-white p-5 shadow-[8px_8px_0_#21312a] md:p-8">
              {children}
            </section>
          </div>
        </main>
      </div>
    </Suspense>
  )
}
