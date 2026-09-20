import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import {
  fetchCountries,
  fetchRankings,
  fetchScores,
  fetchVisaFreeCounts,
  getPassportRoutes,
  getPassportTerritoryRoutes,
  fetchTerritoryNotes,
  fetchReferences,
  fetchInvestmentPrograms,
} from '@/lib/data'
import { countRoutesByStatus, STATUS_LABELS, getContinent, CONTINENTS, TERRITORY_NAME_TO_CODE } from '@/lib/utils'
import FlagImg from '@/components/FlagImg'
import StatusBadge from '@/components/StatusBadge'
import DestinationList from '@/components/DestinationList'
import PassportWorldMap from '@/components/PassportWorldMap'
import TerritoryNotes from '@/components/TerritoryNotes'
import InvestmentBadge from '@/components/InvestmentBadge'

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
    title: `${name} Passport — Rank ${rank?.rank ?? '?'} | Passe`,
    description: `${name} passport holders can visit ${vf} countries visa-free. Rank ${rank?.rank ?? '?'}, mobility score ${rank ? Math.round(rank.score) : '?'}.`,
  }
}

export default async function PassportDetailPage({ params }: Props) {
  const { code } = await params
  const [countries, rankings, scores, visaFreeCounts, routes, allTerritoryRoutes, territoryNotes, references, investmentPrograms] = await Promise.all([
    fetchCountries(),
    fetchRankings(),
    fetchScores(),
    fetchVisaFreeCounts(),
    getPassportRoutes(code),
    getPassportTerritoryRoutes(code),
    fetchTerritoryNotes(code),
    fetchReferences(code),
    fetchInvestmentPrograms(code),
  ])

  const notedCodes = new Set(territoryNotes.map((e) => TERRITORY_NAME_TO_CODE[e.name]).filter(Boolean))
  const territoryRoutes = allTerritoryRoutes.filter((r) => !notedCodes.has(r.destination))

  const name = countries[code]
  if (!name) notFound()

  const rankEntry = rankings.find((r) => r.passport === code)
  const rank = rankEntry?.rank ?? 0
  const score = scores[code] ?? 0
  const counts = countRoutesByStatus(routes)
  const continentReach = CONTINENTS.map((continent) => {
  const total = Object.keys(countries).filter((c) => getContinent(c) === continent && c !== code).length
  const accessible = routes.filter((r) => getContinent(r.destination) === continent && r.status !== 'vr' && r.status !== 'ar').length
  return { continent, total, accessible, pct: total ? Math.round((accessible / total) * 100) : 0 }
})
  const worldReachPct = routes.length
    ? Math.round((routes.filter((r) => r.status !== 'vr' && r.status !== 'ar').length / routes.length) * 100)
    : 0

  // Nearby passports
  const nearby = rankings.filter((r) => Math.abs(r.rank - rank) <= 3 && r.passport !== code)

  const STAT_CARDS = [
    { key: 'vf', label: 'Visa Free' },
    { key: 'et', label: 'ETA' },
    { key: 'vo', label: 'Visa on Arrival' },
    { key: 'ev', label: 'eVisa' },
    { key: 'vr', label: 'Visa Required' },
    { key: 'ar', label: 'Admission Refused' },
  ]

  const territoriesContent = (
    <>
      <TerritoryNotes entries={territoryNotes} passportName={name} references={references} />
      {territoryRoutes.length > 0 && (
        <section className="space-y-4 pt-8 border-t border-border">
          <div>
            <h2 className="text-lg font-semibold text-text">Territories</h2>
            <p className="text-xs text-muted mt-1">
              Visa requirements for {name} passport holders at territories with their own immigration authority.
            </p>
          </div>
          <DestinationList routes={territoryRoutes} countries={countries} mode="destination" references={{ [code]: references }} imageMode="flag" />
        </section>
      )}
    </>
  )

  return (
    <div className="max-w-content mx-auto px-4 md:px-6 py-10">
      <div className="lg:grid lg:grid-cols-2 lg:gap-10 lg:items-start space-y-10 lg:space-y-0">

      <div id="passport-first-column" className="space-y-10">
      <section className="flex flex-col sm:flex-row sm:items-end gap-6">
        <div className="flex items-center gap-4 flex-1">
          <FlagImg code={code} size={96} className="rounded" />
          <div>
            <h1 className="text-3xl font-bold text-text">{name}</h1>
            <div className="flex items-center gap-3 mt-1 text-sm text-muted">
              <span>Rank <span className="text-accent font-semibold">{rank}</span></span>
              <span>·</span>
              <span>Mobility score <span className="text-text font-semibold">{Math.round(score)}</span></span>
            </div>
          </div>
        </div>
      </section>

      {/* Access breakdown */}
<section className="space-y-3">
  <div className="space-y-2">
    {STAT_CARDS.map(({ key, label }) => {
      const count = counts[key as keyof typeof counts]
      const pct = Math.round((count / routes.length) * 100)
      return (
        <div key={key} className="flex items-center gap-2">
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
  <div className="flex items-center">
    <div className="space-y-2.5">
      {continentReach.map(({ continent, pct }) => (
        <div key={continent} className="flex items-center gap-2">
          <span className="text-sm text-text">{continent}</span>
          <span className="text-sm text-muted">{pct}%</span>
        </div>
      ))}
    </div>
    <div className="flex-1 flex items-center justify-center">
      {(() => {
        const size = 128
        const stroke = 10
        const radius = (size - stroke) / 2
        const circumference = 2 * Math.PI * radius
        const offset = circumference - (worldReachPct / 100) * circumference
        return (
          <div className="relative" style={{ width: size, height: size }}>
            <svg width={size} height={size} className="-rotate-90">
              <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--border)" strokeWidth={stroke} />
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="var(--accent)"
                strokeWidth={stroke}
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xl font-bold text-text">{worldReachPct}%</span>
            </div>
          </div>
        )
      })()}
    </div>
  </div>
</section>

{/* Compare / Improve */}
<section className="grid grid-cols-2 gap-3">
  <Link
    href={`/compare?a=${code}`}
    className="inline-flex items-center justify-center px-4 py-2.5 border border-border rounded-xl text-sm text-muted hover:text-text hover:border-accent/50 transition-colors"
  >
    Compare
  </Link>
  <Link
    href={`/passport/${code}/combine`}
    className="inline-flex items-center justify-center px-4 py-2.5 border border-border rounded-xl text-sm text-muted hover:text-accent hover:border-accent/50 transition-colors"
  >
    Improve
  </Link>
</section>

<div className="hidden lg:block space-y-10">{territoriesContent}</div>

<InvestmentBadge programs={investmentPrograms} code={code} />
      </div>

      <div className="space-y-10">
      {/* World map */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-text">Visa map</h2>
        <PassportWorldMap code={code} routes={routes} countries={countries} references={references} />
      </section>

      {/* Destination list */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-text">Destinations</h2>
        <DestinationList routes={routes} countries={countries} mode="destination" references={{ [code]: references }} />
      </section>

      <div className="lg:hidden space-y-10">{territoriesContent}</div>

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
                  <span>{r.rank} {countries[r.passport] ?? r.passport}</span>
                </Link>
              ))}
          </div>
        </section>
      )}
      </div>

      </div>
    </div>
  )
}
