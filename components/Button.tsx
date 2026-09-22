import Link from 'next/link'
import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'link' | 'chip' | 'icon' | 'iconFloat'
export type ButtonSize = 'sm' | 'md' | 'lg'

const BASE =
  'inline-flex items-center justify-center gap-2 font-medium transition-colors ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 ' +
  'disabled:opacity-40 disabled:pointer-events-none'

const VARIANT: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-white hover:bg-accent/90',
  secondary: 'bg-surface2 border border-border text-muted hover:text-text hover:border-accent/50',
  ghost: 'text-muted hover:text-text hover:bg-surface2',
  link: 'text-muted hover:text-accent',
  chip: 'bg-surface border border-border text-muted hover:text-text',
  icon: 'text-muted hover:text-text hover:bg-surface2',
  iconFloat: 'border border-border bg-surface2/80 backdrop-blur-sm text-muted hover:text-text',
}

// Full replacement class sets for the active state — kept separate from
// VARIANT rather than appended to it, since Tailwind utilities share
// specificity and conflicting bg-*/text-* pairs in one class string
// resolve by stylesheet order, not string order.
const VARIANT_ACTIVE: Partial<Record<ButtonVariant, string>> = {
  chip: 'bg-accent border border-accent text-white hover:text-white',
  ghost: 'bg-surface2 text-text hover:bg-surface2',
}

const SIZE: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs rounded-lg',
  md: 'px-4 py-2.5 text-sm rounded-xl',
  lg: 'px-6 py-3 text-sm rounded-xl',
}

const ICON_SIZE: Record<ButtonSize, string> = {
  sm: 'w-6 h-6 rounded-md',
  md: 'w-7 h-7 rounded-md',
  lg: 'w-8 h-8 rounded-lg',
}

const LINK_SIZE: Record<ButtonSize, string> = { sm: 'text-xs', md: 'text-sm', lg: 'text-sm' }

interface VariantProps {
  variant?: ButtonVariant
  size?: ButtonSize
  active?: boolean
  className?: string
}

export function buttonClass({ variant = 'secondary', size = 'md', active = false, className = '' }: VariantProps = {}) {
  const isIcon = variant === 'icon' || variant === 'iconFloat'
  const isBare = variant === 'link'
  const sizeClass = isIcon ? ICON_SIZE[size] : isBare ? LINK_SIZE[size] : SIZE[size]
  const variantClass = (active && VARIANT_ACTIVE[variant]) || VARIANT[variant]
  return [BASE, variantClass, sizeClass, className].filter(Boolean).join(' ')
}

type CommonProps = VariantProps & { href?: string }
type ButtonOnlyProps = CommonProps & Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof CommonProps>
type LinkOnlyProps = CommonProps & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof CommonProps> & { href: string }

export default function Button(props: ButtonOnlyProps | LinkOnlyProps) {
  const { variant, size, active, className, href, ...rest } = props
  const cls = buttonClass({ variant, size, active, className })

  if (href) {
    return <Link href={href} className={cls} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)} />
  }
  return <button type="button" className={cls} {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)} />
}
