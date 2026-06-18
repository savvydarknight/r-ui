import Link from 'next/link'
import PassportIndexLogo from './PassportIndexLogo'
import ThemeToggle from './ThemeToggle'

const NAV_LINKS = [
  { href: '/rankings', label: 'Rankings' },
  { href: '/passport/SG', label: 'Passport' },
  { href: '/compare', label: 'Compare' },
  { href: '/visa-checker', label: 'Visa Checker' },
]

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#30363d] bg-[#0d1117]/90 backdrop-blur-md">
      <div className="max-w-[1100px] mx-auto px-6 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <PassportIndexLogo />
          <span className="text-sm font-semibold text-[#e6edf3] group-hover:text-[#2f81f7] transition-colors">
            passport-index
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map(({ href, label }) => (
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
      </div>
    </header>
  )
}
