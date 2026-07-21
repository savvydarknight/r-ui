import Link from 'next/link'
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { fetchCountries, fetchRankings } from '@/lib/data'
import PassportCard from '@/components/PassportCard'
import HomePassportSearch from '@/components/HomePassportSearch'

export const metadata: Metadata = {
  title: 'Passe — Your passport, explored.',
  description: 'World leading instant visa requirements and mobility scores platform.',
}

export default async function HomePage() {
  const [countries, rankings] = await Promise.all([
    fetchCountries(),
    fetchRankings(),
  ])

  const options = Object.entries(countries)
    .map(([code, name]) => ({ code, name }))
    .sort((a, b) => a.name.localeCompare(b.name))

  const top10 = rankings.slice(0, 10)

  return (
    <div className="max-w-[1100px] mx-auto px-4 md:px-6 py-16">
      <h1 className="text-4xl md:text-5xl font-bold text-text leading-tight tracking-tight text-center">
        Your passport,<br />explored.
      </h1>

      <div className="relative h-[560px]">
        <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 flex flex-col items-center text-center gap-6">
          <div className="w-full max-w-md">
            <HomePassportSearch options={options} />
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/visa-checker"
              className="text-sm text-muted hover:text-text flex items-center gap-1.5 transition-colors"
            >
              Visa Checker
            </Link>
          </div>
        </div>

        {/* Top 10 */}
        <section className="absolute bottom-0 left-0 right-0 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-text">Top passports</h2>
            <Link href="/rankings" className="text-sm text-muted hover:text-accent transition-colors">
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
      </div>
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
