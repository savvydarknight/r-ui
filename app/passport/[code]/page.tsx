import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import {
  fetchCountries,
  fetchRankings,
  fetchScores,
  fetchVisaFreeCounts,
  getPassportRoutes,
} from '@/lib/data'
import { countRoutesByStatus, STATUS_LABELS, STATUS_COLORS, getContinent, CONTINENTS } from '@/lib/utils'
import FlagImg from '@/components/FlagImg'
import StatusBadge from '@/components/StatusBadge'
import DestinationList from '@/components/DestinationList'

interface Props {
  params: Promise<{ code: string }>
}

export async function generateStaticParams() {
  const countries = await fetchCountries()
  return Object.keys(countries).map((code) => ({ code }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params
  const [countries, rankings, visaFreeCounts] = await Promise.all([
    fetchCountries(),
    fetchRankings(),
    fetchVisaFreeCounts(),
  ])
  const name = countries[code]
  if (!name) return {}
  const rank = rankings.find((r) => r.passport === code)
  const vf = visaFreeCounts[code] ?? 0
  return {
    title: `${name} Passport — Rank #${rank?.rank ?? '?'} | Passport Index`,
    description: `${name} passport holders can visit ${vf} countries visa-free. Rank #${rank?.rank ?? '?'}, mobility score ${rank?.score ?? '?'}.`,
  }
}

export default async function PassportDetailPage({ params }: Props) {
  const { code } = await params
  const [countries, rankings, scores, visaFreeCounts, routes] = await Promise.all([
    fetchCountries(),
    fetchRankings(),
    fetchScores(),
    fetchVisaFreeCounts(),
    getPassportRoutes(code),
  ])

  const name = countries[code]
  if (!name) notFound()

  const rankEntry = rankings.find((r) => r.passport === code)
  const rank = rankEntry?.rank ?? 0
  const score = scores[code] ?? 0
  const counts = countRoutesByStatus(routes)
  const continentReach = CONTINENTS.map((continent) => {
  const total = Object.keys(countries).filter((c) => getContinent(c) === continent).length
  const accessible = routes.filter((r) => getContinent(r.destination) === continent && r.status !== 'vr').length
  return { continent, total, accessible, pct: total ? Math.round((accessible / total) * 100) : 0 }
})

  // Nearby passports
  const nearby = rankings.filter((r) => Math.abs(r.rank - rank) <= 3 && r.passport !== code)

  const STAT_CARDS = [
    { key: 'vf', label: 'Visa Free', color: STATUS_COLORS.vf },
    { key: 'vo', label: 'Visa on Arrival', color: STATUS_COLORS.vo },
    { key: 'ev', label: 'eVisa', color: STATUS_COLORS.ev },
    { key: 'et', label: 'ETA', color: STATUS_COLORS.et },
    { key: 'vr', label: 'Visa Required', color: STATUS_COLORS.vr },
  ]

  return (
    <div className="max-w-[1100px] mx-auto px-4 md:px-6 py-10 space-y-10">
      
      {/* Hero */}
      <section className="flex flex-col sm:flex-row sm:items-end gap-6">
        <div className="flex items-center gap-4 flex-1">
          <FlagImg code={code} size={96} className="rounded" />
          <div>
            <h1 className="text-3xl font-bold text-text">{name}</h1>
            <div className="flex items-center gap-3 mt-1 text-sm text-muted">
              <span>Rank <span className="text-accent font-semibold">#{rank}</span></span>
              <span>·</span>
              <span>Mobility score <span className="text-text font-semibold">{score}</span></span>
            </div>
          </div>
        </div>
        <Link
          href={`/compare?a=${code}&b=US`}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-surface border border-border rounded-xl text-sm text-muted hover:text-text hover:border-accent/50 transition-colors"
        >
          Compare with another passport
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 7H11M11 7L8 4M11 7L8 10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </Link>
        
        <Link
  href={`/passport/${code}/combine`}
  className="inline-flex items-center justify-center px-4 py-2 bg-surface border border-border rounded-xl text-muted hover:text-accent hover:border-accent/50 transition-colors"
  aria-label="Combine with other passports"
>
  Improve
</Link>
      </section>

      {/* Access breakdown */}
<section className="space-y-3">
  <div className="flex h-1 rounded-full overflow-hidden bg-surface">
    {STAT_CARDS.map(({ key, color }) => {
      const pct = (counts[key as keyof typeof counts] / routes.length) * 100
      return pct > 0 ? <div key={key} style={{ width: `${pct}%`, backgroundColor: color }} /> : null
    })}
  </div>
  <div className="grid grid-cols-2 sm:grid-cols-5 gap-x-4 gap-y-3">
    {STAT_CARDS.map(({ key, label, color }) => {
      const count = counts[key as keyof typeof counts]
      const pct = Math.round((count / routes.length) * 100)
      return (
        <div key={key} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: color }} />
          <span className="text-sm font-semibold text-text">{count}</span>
          <span className="text-sm text-muted">{label}</span>
          <span className="text-sm text-muted ml-auto">{pct}%</span>
        </div>
      )
    })}
  </div>
</section>

{/* World reach */}
<section className="space-y-3">
  <h2 className="text-lg font-semibold text-text">World reach</h2>
  <div className="space-y-2.5">
    {continentReach.map(({ continent, total, accessible, pct }) => (
      <div key={continent} className="flex items-center gap-3">
        <span className="text-sm text-text w-24 shrink-0">{continent}</span>
        <div className="flex-1 h-1 rounded-full bg-surface overflow-hidden">
          <div className="h-full bg-accent rounded-full" style={{ width: `${pct}%` }} />
        </div>
        <span className="text-xs text-muted w-20 shrink-0 text-right">{accessible}/{total} · {pct}%</span>
      </div>
    ))}
  </div>
</section>

      {/* Destination list */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-text">Destinations</h2>
        <DestinationList routes={routes} countries={countries} mode="destination" />
      </section>

      {/* Nearby passports */}
      {nearby.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-text">Passports ranked near {name}</h2>
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {[...rankings.filter((r) => Math.abs(r.rank - rank) <= 3)]
              .sort((a, b) => a.rank - b.rank)
              .map((r) => (
                <Link
                  key={r.passport}
                  href={`/passport/${r.passport}`}
                  className={`flex-shrink-0 flex items-center gap-2 px-4 py-2.5 border rounded-xl text-sm transition-colors ${
                    r.passport === code
                      ? 'bg-accent/10 border-accent/40 text-accent'
                      : 'bg-surface border-border text-muted hover:text-text'
                  }`}
                >
                  <FlagImg code={r.passport} size={16} />
                  <span>#{r.rank} {countries[r.passport] ?? r.passport}</span>
                </Link>
              ))}
          </div>
        </section>
      )}
    </div>
  )
}
