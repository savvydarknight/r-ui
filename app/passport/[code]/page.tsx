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
import { countRoutesByStatus, STATUS_LABELS, STATUS_COLORS } from '@/lib/utils'
import FlagImg from '@/components/FlagImg'
import StatusBadge from '@/components/StatusBadge'
import DestinationList from '@/components/DestinationList'

interface Props {
  params: { code: string }
}

export async function generateStaticParams() {
  const countries = await fetchCountries()
  return Object.keys(countries).map((code) => ({ code }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [countries, rankings, visaFreeCounts] = await Promise.all([
    fetchCountries(),
    fetchRankings(),
    fetchVisaFreeCounts(),
  ])
  const name = countries[params.code]
  if (!name) return {}
  const rank = rankings.find((r) => r.passport === params.code)
  const vf = visaFreeCounts[params.code] ?? 0
  return {
    title: `${name} Passport — Rank #${rank?.rank ?? '?'} | Passport Index`,
    description: `${name} passport holders can visit ${vf} countries visa-free. Rank #${rank?.rank ?? '?'}, mobility score ${rank?.score ?? '?'}.`,
  }
}

export default async function PassportDetailPage({ params }: Props) {
  const [countries, rankings, scores, visaFreeCounts, routes] = await Promise.all([
    fetchCountries(),
    fetchRankings(),
    fetchScores(),
    fetchVisaFreeCounts(),
    getPassportRoutes(params.code),
  ])

  const name = countries[params.code]
  if (!name) notFound()

  const rankEntry = rankings.find((r) => r.passport === params.code)
  const rank = rankEntry?.rank ?? 0
  const score = scores[params.code] ?? 0
  const counts = countRoutesByStatus(routes)

  // Nearby passports
  const nearby = rankings.filter((r) => Math.abs(r.rank - rank) <= 3 && r.passport !== params.code)

  const STAT_CARDS = [
    { key: 'vf', label: 'Visa Free', color: '#3fb950' },
    { key: 'vo', label: 'On Arrival', color: '#d29922' },
    { key: 'ev', label: 'eVisa', color: '#a371f7' },
    { key: 'et', label: 'ETA', color: '#58a6ff' },
    { key: 'vr', label: 'Visa Req\'d', color: '#f85149' },
  ]

  return (
    <div className="max-w-[1100px] mx-auto px-4 md:px-6 py-10 space-y-10">
      {/* Hero */}
      <section className="flex flex-col sm:flex-row sm:items-end gap-6">
        <div className="flex items-center gap-4 flex-1">
          <FlagImg code={params.code} size={48} className="rounded" />
          <div>
            <h1 className="text-3xl font-bold text-[#e6edf3]">{name}</h1>
            <div className="flex items-center gap-3 mt-1 text-sm text-[#7d8590]">
              <span>Rank <span className="text-[#2f81f7] font-semibold">#{rank}</span></span>
              <span>·</span>
              <span>Mobility score <span className="text-[#e6edf3] font-semibold">{score}</span></span>
            </div>
          </div>
        </div>
        <Link
          href={`/compare?a=${params.code}&b=US`}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#161b22] border border-[#30363d] rounded-xl text-sm text-[#7d8590] hover:text-[#e6edf3] hover:border-[#2f81f7]/50 transition-colors"
        >
          Compare with another passport
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 7H11M11 7L8 4M11 7L8 10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </Link>
      </section>

      {/* Stat cards */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {STAT_CARDS.map(({ key, label, color }) => (
          <div
            key={key}
            className="flex flex-col items-center gap-1 py-5 bg-[#161b22] border border-[#30363d] rounded-xl"
            style={{ borderTopColor: color, borderTopWidth: 2 }}
          >
            <span className="text-2xl font-bold" style={{ color }}>{counts[key as keyof typeof counts]}</span>
            <span className="text-xs text-[#7d8590] text-center">{label}</span>
          </div>
        ))}
      </section>

      {/* Destination list */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-[#e6edf3]">Destinations</h2>
        <DestinationList routes={routes} countries={countries} mode="destination" />
      </section>

      {/* Nearby passports */}
      {nearby.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#e6edf3]">Passports ranked near {name}</h2>
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {[...rankings.filter((r) => Math.abs(r.rank - rank) <= 3)]
              .sort((a, b) => a.rank - b.rank)
              .map((r) => (
                <Link
                  key={r.passport}
                  href={`/passport/${r.passport}`}
                  className={`flex-shrink-0 flex items-center gap-2 px-4 py-2.5 border rounded-xl text-sm transition-colors ${
                    r.passport === params.code
                      ? 'bg-[#2f81f7]/10 border-[#2f81f7]/40 text-[#2f81f7]'
                      : 'bg-[#161b22] border-[#30363d] text-[#7d8590] hover:text-[#e6edf3]'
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
