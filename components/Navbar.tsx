'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/rankings', label: 'Rankings' },
  { href: '/compare', label: 'Compare' },
  { href: '/visa-checker', label: 'Visa Checker' },
  { href: '/mobility', label: 'Mobility' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  // Lock background scroll while the overlay is open
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  // Close the overlay on route change
  useEffect(() => { setOpen(false) }, [pathname])

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border bg-bg/90 backdrop-blur-md">
        <div className="max-w-[1100px] mx-auto px-4 md:px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center group">
            <span className="text-[15px] font-light uppercase tracking-[0.32em] text-text group-hover:text-accent transition-colors duration-300">
              Passe
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            {NAV_LINKS.filter((l) => l.href !== '/' && l.href !== '/mobility').map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="text-sm text-muted hover:text-text transition-colors"
              >
                {label}
              </Link>
            ))}
            <div className="relative group">
              <Link href="/mobility" className="text-sm text-muted hover:text-text transition-colors">
                Mobility
              </Link>
              <div className="absolute left-0 top-full pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-opacity">
                <div className="bg-surface border border-border rounded-xl overflow-hidden min-w-[160px]">
                  <Link href="/mobility/citizenship" className="block px-4 py-2.5 text-sm text-muted hover:text-text hover:bg-surface2 transition-colors">
                    Citizenship <span className="text-xs text-muted">(CBI)</span>
                  </Link>
                  <Link href="/mobility/residency" className="block px-4 py-2.5 text-sm text-muted hover:text-text hover:bg-surface2 transition-colors">
                    Residency <span className="text-xs text-muted">(RBI)</span>
                  </Link>
                </div>
              </div>
            </div>
          </nav>

          <button
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            className="md:hidden relative w-9 h-9 flex items-center justify-center"
          >
            <span
              className="absolute w-5 h-[1.6px] bg-text rounded-full transition-all duration-300 ease-[cubic-bezier(0.65,0,0.35,1)]"
              style={{ transform: open ? 'rotate(45deg)' : 'translateY(-5px)' }}
            />
            <span
              className="absolute w-5 h-[1.6px] bg-text rounded-full transition-all duration-200 ease-[cubic-bezier(0.65,0,0.35,1)]"
              style={{ opacity: open ? 0 : 1, transform: open ? 'scaleX(0)' : 'scaleX(1)' }}
            />
            <span
              className="absolute w-5 h-[1.6px] bg-text rounded-full transition-all duration-300 ease-[cubic-bezier(0.65,0,0.35,1)]"
              style={{ transform: open ? 'rotate(-45deg)' : 'translateY(5px)' }}
            />
          </button>
        </div>
      </header>

      {/* Full-screen mobile menu overlay — sheet slides in left to right */}
      <div
        className={`md:hidden fixed top-14 inset-x-0 bottom-0 z-40 bg-bg flex flex-col items-start justify-start pt-10 gap-1 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          open ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
        style={{
          transform: open ? 'translateX(0)' : 'translateX(-100%)',
        }}
      >
        {NAV_LINKS.map(({ href, label }, i) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-4 w-full px-6 py-3 text-2xl font-semibold transition-[opacity,transform] duration-[400ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                active ? 'text-accent' : 'text-text hover:text-accent'
              }`}
              style={{
                transitionDelay: open ? `${i * 60}ms` : '0ms',
                opacity: open ? 1 : 0,
                transform: open ? 'translateY(0)' : 'translateY(14px)',
              }}
            >
              <span className="w-[18px] h-[2px] bg-accent shrink-0" />
              {label}
            </Link>
          )
        })}
      </div>
    </>
  )
}
