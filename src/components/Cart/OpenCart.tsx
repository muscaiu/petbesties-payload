import clsx from 'clsx'
import { ShoppingCart } from 'lucide-react'
import React from 'react'

export function OpenCartButton({
  className,
  quantity,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  className?: string
  quantity?: number
}) {
  return (
    <button
      className={clsx(
        'relative inline-flex items-center gap-2 rounded-full border-2 border-[#21312a] bg-white px-4 py-2 text-sm font-black uppercase tracking-wider text-[#21312a] shadow-[3px_3px_0_#21312a] transition hover:-translate-y-0.5 hover:cursor-pointer hover:bg-[#ffcf4a]',
        className,
      )}
      {...rest}
    >
      <ShoppingCart className="size-4" />
      <span>Cart</span>

      {quantity ? (
        <span className="rounded-full bg-[#fd6f4f] px-2 py-0.5 text-xs text-white">{quantity}</span>
      ) : null}
    </button>
  )
}
