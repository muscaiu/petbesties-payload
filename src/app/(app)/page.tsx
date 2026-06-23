import {
  fetchCategories,
  fetchPublishedProducts,
  plainTextFromRichText,
} from '@/utilities/cms'
import { Cart } from '@/components/Cart'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Pet Besties | A Pet Supply Shop',
  description: 'A cheerful Payload CMS powered pet store demo with categories, products, offers, and themeable sections.',
}

type StoreProduct = {
  id: string | number
  title: string
  description: string
  price: string
  badge?: string
  emoji: string
  category: string
  slug?: string
}

type StoreCategory = {
  title: string
  emoji: string
  color: string
  href: string
}


const categoryStyles: Record<string, Pick<StoreCategory, 'emoji' | 'color'>> = {
  birds: { emoji: '🦜', color: 'bg-[#d8f5ff]' },
  cats: { emoji: '🐱', color: 'bg-[#ffd6e8]' },
  dogs: { emoji: '🐶', color: 'bg-[#ffe5b8]' },
  fish: { emoji: '🐠', color: 'bg-[#d7f7ec]' },
  reptiles: { emoji: '🦎', color: 'bg-[#e7f9c9]' },
  'small-animals': { emoji: '🐹', color: 'bg-[#eee2ff]' },
}

function categoryKey(value: unknown): string {
  return String(value || '').toLowerCase().replace(/\s+/g, '-')
}


async function getStoreData() {
  try {
    const [categoryResult, productResult] = await Promise.all([
      fetchCategories(12),
      fetchPublishedProducts(8, 1),
    ])

    const payloadCategories = categoryResult.docs.map((category: any) => {
      const key = categoryKey(category.slug || category.title)
      const style = categoryStyles[key] || { emoji: '🐾', color: 'bg-[#fff1c7]' }

      return {
        title: category.title || 'Pet category',
        emoji: style.emoji,
        color: style.color,
        href: `/shop?category=${category.id}`,
      }
    })

    const payloadProducts = productResult.docs.map((product: any, index) => {
      const category = Array.isArray(product.categories) && product.categories[0]
      const categoryTitle = typeof category === 'object' ? category.title : 'Pet supplies'
      const style = categoryStyles[categoryKey(category?.slug || categoryTitle)] || {
        emoji: '🐾',
        color: 'bg-[#fff1c7]',
      }
      const price = product.priceInUSD ?? product.price ?? product.basePrice ?? product.variants?.[0]?.price

      return {
        id: product.id,
        title: product.title || 'Untitled product',
        description:
          plainTextFromRichText(product.description) ||
          product.meta?.description ||
          'Product details are managed in Payload CMS.',
        price: typeof price === 'number' ? `€${(price / 100).toFixed(2)}` : 'View price',
        badge: index === 0 ? 'CMS Product' : undefined,
        emoji: style.emoji,
        category: categoryTitle,
        slug: product.slug,
      }
    })

    return {
      categories: payloadCategories,
      products: payloadProducts,
      source: payloadProducts.length ? 'Payload CMS' : 'CMS empty',
    }
  } catch (_error) {
    return {
      categories: [],
      products: [],
      source: 'CMS unavailable',
    }
  }
}

export default async function PetBestiesHomePage() {
  const { categories, products, source } = await getStoreData()

  return (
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
            <a
              className="rounded-full border-2 border-[#21312a] bg-white px-4 py-2 shadow-[3px_3px_0_#21312a] transition hover:-translate-y-0.5 hover:bg-[#ffcf4a]"
              href="/shop"
            >
              Shop All
            </a>
            {categories.slice(0, 4).map((category) => (
              <a
                className="rounded-full border-2 border-[#21312a] bg-white px-4 py-2 shadow-[3px_3px_0_#21312a] transition hover:-translate-y-0.5 hover:bg-[#ffcf4a]"
                href={category.href}
                key={category.title}
              >
                {category.title}
              </a>
            ))}
            <a
              className="rounded-full border-2 border-[#21312a] bg-white px-4 py-2 shadow-[3px_3px_0_#21312a] transition hover:-translate-y-0.5 hover:bg-[#ffcf4a]"
              href="/contact"
            >
              Contact
            </a>
            <Cart />
          </nav>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden border-b-4 border-[#21312a] bg-[radial-gradient(circle_at_top_left,#ffe7a3,transparent_35%),linear-gradient(135deg,#fff8ed_0%,#ffd6e8_45%,#d8f5ff_100%)]">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 md:grid-cols-[1.05fr_0.95fr] md:py-24">
            <div>
              <p className="mb-5 inline-flex rounded-full border-2 border-[#21312a] bg-white px-4 py-2 text-sm font-black uppercase tracking-[0.2em] shadow-[4px_4px_0_#21312a]">
                🐾 Fresh bestie-approved picks from the CMS
              </p>
              <h1 className="max-w-3xl text-6xl font-black leading-[0.9] tracking-[-0.06em] text-[#21312a] md:text-8xl">
                Welcome to our pet supply shop
              </h1>
              <p className="mt-6 max-w-xl text-xl font-semibold leading-8 text-[#415249]">
                A playful Payload CMS storefront inspired by classic pet shop templates: big promos,
                animal categories, cheerful cards, and products managed from /admin.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <a
                  className="rounded-full border-4 border-[#21312a] bg-[#fd6f4f] px-7 py-4 text-lg font-black text-white shadow-[6px_6px_0_#21312a] transition hover:-translate-y-1"
                  href="/shop"
                >
                  Start Shopping
                </a>
                <a
                  className="rounded-full border-4 border-[#21312a] bg-white px-7 py-4 text-lg font-black shadow-[6px_6px_0_#21312a] transition hover:-translate-y-1 hover:bg-[#ffcf4a]"
                  href="/admin"
                >
                  Manage in Payload
                </a>
              </div>
              <p className="mt-5 text-sm font-bold text-[#6b746f]">Product source: {source}</p>
            </div>

            <div className="relative mx-auto aspect-square w-full max-w-[520px] rounded-[3rem] border-4 border-[#21312a] bg-white p-6 shadow-[14px_14px_0_#21312a]">
              <div className="absolute -left-6 top-10 rotate-[-8deg] rounded-3xl border-4 border-[#21312a] bg-[#ffcf4a] px-5 py-3 text-2xl font-black shadow-[5px_5px_0_#21312a]">
                Bestie Picks
              </div>
              <div className="grid h-full grid-cols-2 gap-4 pt-12">
                {['🐶', '🐱', '🦜', '🐠'].map((emoji, index) => (
                  <div
                    className="grid place-items-center rounded-[2rem] border-4 border-[#21312a] bg-[#fff8ed] text-7xl shadow-[5px_5px_0_#21312a]"
                    key={emoji}
                  >
                    <span className={index % 2 ? 'rotate-6' : '-rotate-6'}>{emoji}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-14">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="font-black uppercase tracking-[0.25em] text-[#fd6f4f]">Shop by pet</p>
              <h2 className="mt-2 text-4xl font-black tracking-[-0.04em] md:text-6xl">Find their favorites</h2>
            </div>
            <a className="font-black underline decoration-[#fd6f4f] decoration-4 underline-offset-8" href="/shop">
              Shop all categories
            </a>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <a
                className={`${category.color} group rounded-[2rem] border-4 border-[#21312a] p-6 shadow-[8px_8px_0_#21312a] transition hover:-translate-y-1`}
                href={category.href}
                key={category.title}
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-3xl font-black tracking-[-0.03em]">{category.title}</h3>
                    <p className="mt-2 font-bold text-[#526157]">Food, toys, care and cozy things</p>
                  </div>
                  <span className="text-6xl transition group-hover:rotate-6">{category.emoji}</span>
                </div>
                <span className="mt-6 inline-flex rounded-full border-2 border-[#21312a] bg-white px-4 py-2 font-black shadow-[3px_3px_0_#21312a]">
                  Shop Now
                </span>
              </a>
            ))}
          </div>
        </section>

        <section className="border-y-4 border-[#21312a] bg-[#21312a] px-5 py-14 text-white">
          <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-[0.75fr_1.25fr] md:items-center">
            <div className="rounded-[2rem] border-4 border-white bg-[#fd6f4f] p-8 shadow-[8px_8px_0_#ffcf4a]">
              <p className="text-sm font-black uppercase tracking-[0.25em]">CMS picks</p>
              <h2 className="mt-3 text-5xl font-black tracking-[-0.05em]">Fresh finds</h2>
              <p className="mt-3 text-2xl font-black">from your product catalog</p>
              <a className="mt-6 inline-flex rounded-full border-4 border-white bg-[#ffcf4a] px-6 py-3 font-black text-[#21312a]" href="/shop">
                Shop Now
              </a>
            </div>
            <div>
              <p className="font-black uppercase tracking-[0.25em] text-[#ffcf4a]">Our pets&apos; choice</p>
              <h2 className="mt-2 text-4xl font-black tracking-[-0.04em] md:text-6xl">Featured products</h2>
              <p className="mt-4 max-w-2xl text-lg font-semibold text-white/75">
                These cards are wired to Payload products when the CMS has data, with demo content as fallback.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-14">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <a
                className="group rounded-[2rem] border-4 border-[#21312a] bg-white p-5 shadow-[8px_8px_0_#21312a] transition hover:-translate-y-1"
                href={product.slug ? `/products/${product.slug}` : '/shop'}
                key={product.id}
              >
                <div className="relative grid aspect-square place-items-center rounded-[1.5rem] bg-[#fff1c7] text-8xl">
                  {product.badge ? (
                    <span className="absolute left-3 top-3 rounded-full border-2 border-[#21312a] bg-[#fd6f4f] px-3 py-1 text-xs font-black uppercase tracking-wider text-white">
                      {product.badge}
                    </span>
                  ) : null}
                  <span className="transition group-hover:scale-110 group-hover:rotate-6">{product.emoji}</span>
                </div>
                <p className="mt-5 text-xs font-black uppercase tracking-[0.2em] text-[#fd6f4f]">{product.category}</p>
                <h3 className="mt-2 text-2xl font-black tracking-[-0.03em]">{product.title}</h3>
                <p className="mt-2 min-h-16 text-sm font-semibold leading-6 text-[#59665f]">{product.description}</p>
                <div className="mt-5 flex items-center justify-between">
                  <span className="text-2xl font-black">{product.price}</span>
                  <span className="rounded-full border-2 border-[#21312a] bg-[#ffcf4a] px-4 py-2 text-sm font-black shadow-[3px_3px_0_#21312a]">
                    View
                  </span>
                </div>
              </a>
            ))}
          </div>
        </section>

        <section className="bg-[#ffd6e8] px-5 py-16">
          <div className="mx-auto grid max-w-7xl gap-8 rounded-[2.5rem] border-4 border-[#21312a] bg-white p-8 shadow-[10px_10px_0_#21312a] md:grid-cols-3">
            {[
              ['🚚', 'Fast local delivery', 'Free shipping promos are easy to edit later from Payload settings.'],
              ['💳', 'Stripe-ready checkout', 'The Payload ecommerce template already includes checkout foundations.'],
              ['🎨', 'Themeable storefront', 'Colors, sections and presets can become Payload-managed next.'],
            ].map(([emoji, title, text]) => (
              <div key={title}>
                <span className="text-5xl">{emoji}</span>
                <h3 className="mt-4 text-2xl font-black">{title}</h3>
                <p className="mt-2 font-semibold leading-7 text-[#59665f]">{text}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
