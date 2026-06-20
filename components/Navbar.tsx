'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import PassportIndexLogo from './PassportIndexLogo'
import ThemeToggle from './ThemeToggle'

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/rankings', label: 'Rankings' },
  { href: '/passport/SG', label: 'Passport' },
  { href: '/compare', label: 'Compare' },
  { href: '/visa-checker', label: 'Visa Checker' },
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
      <header className="sticky top-0 z-50 border-b border-[#30363d] bg-[#0d1117]/90 backdrop-blur-md">
        <div className="max-w-[1100px] mx-auto px-4 md:px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <PassportIndexLogo />
            <span className="text-sm tracking-tight text-[#e6edf3]">
              <span className="font-semibold group-hover:text-[#2f81f7] transition-colors">Passport</span>
              <span className="text-[#2f81f7]"> Index</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            {NAV_LINKS.filter((l) => l.href !== '/').map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="text-sm text-[#7d8590] hover:text-[#e6edf3] transition-colors"
              >
                {label}
              </Link>
            ))}
            <ThemeToggle />
          </nav>

          <button
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            className="md:hidden relative w-9 h-9 flex items-center justify-center"
          >
            <span
              className="absolute w-5 h-[1.6px] bg-[#e6edf3] rounded-full transition-all duration-300 ease-[cubic-bezier(0.65,0,0.35,1)]"
              style={{ transform: open ? 'rotate(45deg)' : 'translateY(-5px)' }}
            />
            <span
              className="absolute w-5 h-[1.6px] bg-[#e6edf3] rounded-full transition-all duration-200 ease-[cubic-bezier(0.65,0,0.35,1)]"
              style={{ opacity: open ? 0 : 1, transform: open ? 'scaleX(0)' : 'scaleX(1)' }}
            />
            <span
              className="absolute w-5 h-[1.6px] bg-[#e6edf3] rounded-full transition-all duration-300 ease-[cubic-bezier(0.65,0,0.35,1)]"
              style={{ transform: open ? 'rotate(-45deg)' : 'translateY(5px)' }}
            />
          </button>
        </div>
      </header>

      {/* Full-screen mobile menu overlay */}
      <div
        className={`md:hidden fixed inset-0 z-40 bg-[#0d1117] flex flex-col items-center justify-center gap-2 transition-all duration-300 ease-[cubic-bezier(0.65,0,0.35,1)] ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        {NAV_LINKS.map(({ href, label }, i) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={`text-2xl font-semibold px-6 py-3 transition-all duration-300 ease-[cubic-bezier(0.65,0,0.35,1)] ${
                active ? 'text-[#2f81f7]' : 'text-[#e6edf3] hover:text-[#2f81f7]'
              }`}
              style={{
                transitionDelay: open ? `${i * 40}ms` : '0ms',
                opacity: open ? 1 : 0,
                transform: open ? 'translateY(0)' : 'translateY(8px)',
              }}
            >
              {label}
            </Link>
          )
        })}
        <div className="mt-6">
          <ThemeToggle />
        </div>
      </div>
    </>
  )
}
