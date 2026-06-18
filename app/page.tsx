import Link from 'next/link'
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { fetchCountries, fetchRankings, fetchMatrix, fetchScores } from '@/lib/data'
import PassportCard from '@/components/PassportCard'
import StatsRow from '@/components/StatsRow'
import VisaCheckerWidget from '@/components/VisaCheckerWidget'
import HomePassportSearch from '@/components/HomePassportSearch'

export const metadata: Metadata = {
  title: 'Passport Index — Your passport, explored.',
  description: '199 passports. 227 destinations. Instantly explore visa requirements and mobility scores worldwide.',
}

export default async function HomePage() {
  const [countries, rankings, scores, matrix] = await Promise.all([
    fetchCountries(),
    fetchRankings(),
    fetchScores(),
    fetchMatrix(),
  ])

  const options = Object.entries(countries)
    .map(([code, name]) => ({ code, name }))
    .sort((a, b) => a.name.localeCompare(b.name))

  const top10 = rankings.slice(0, 10)

  return (
    <div className="max-w-[1100px] mx-auto px-4 md:px-6 py-16 space-y-20">
      {/* Hero */}
      <section className="flex flex-col items-center text-center gap-6">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#2f81f7]/10 border border-[#2f81f7]/20 rounded-full text-xs text-[#2f81f7] font-medium">
          <GlobeIcon />
          199 passports · 227 destinations · Updated 3x yearly
        </div>

        <h1 className="text-4xl md:text-5xl font-bold text-[#e6edf3] leading-tight tracking-tight">
          Your passport,<br />explored.
        </h1>

        <p className="text-[#7d8590] max-w-md text-base leading-relaxed">
          Instant visa requirements for every passport-destination pair. No friction. No ads.
        </p>

        <div className="w-full max-w-md">
          <HomePassportSearch options={options} />
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/rankings"
            className="text-sm text-[#7d8590] hover:text-[#e6edf3] flex items-center gap-1.5 transition-colors"
          >
            Browse rankings
            <ArrowRightIcon />
          </Link>
          <span className="text-[#30363d]">·</span>
          <Link
            href="/compare"
            className="text-sm text-[#7d8590] hover:text-[#e6edf3] flex items-center gap-1.5 transition-colors"
          >
            Compare passports
            <ArrowRightIcon />
          </Link>
        </div>
      </section>

      {/* Quick visa checker */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-[#e6edf3]">Quick check</h2>
        <VisaCheckerWidget options={options} matrix={matrix} />
      </section>

      {/* Top 10 */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#e6edf3]">Top passports</h2>
          <Link href="/rankings" className="text-sm text-[#7d8590] hover:text-[#2f81f7] transition-colors">
            All rankings
          </Link>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
          {top10.map((entry) => (
            <PassportCard
              key={entry.passport}
              code={entry.passport}
              name={countries[entry.passport] ?? entry.passport}
              rank={entry.rank}
              score={entry.score}
            />
          ))}
        </div>
      </section>

      {/* Stats */}
      <StatsRow />
    </div>
  )
}

function GlobeIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1.2" />
      <ellipse cx="6" cy="6" rx="2.5" ry="5" stroke="currentColor" strokeWidth="1.2" />
      <line x1="1" y1="6" x2="11" y2="6" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

function ArrowRightIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path d="M3 7H11M11 7L8 4M11 7L8 10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
