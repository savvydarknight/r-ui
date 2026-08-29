import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { fetchCountries, getCountryInboundRoutes, fetchReferencesForRoutes, fetchInvestmentPrograms } from '@/lib/data'
import { countRoutesByStatus, STATUS_COLORS } from '@/lib/utils'
import FlagImg from '@/components/FlagImg'
import DestinationList from '@/components/DestinationList'
import PassportWorldMap from '@/components/PassportWorldMap'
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
  const countries = await fetchCountries()
  const name = countries[code]
  if (!name) return {}
  return {
    title: `${name} — Destination Access | Passe`,
    description: `See which passports can enter ${name} visa-free, on arrival, or with an eVisa.`,
  }
}

export default async function CountryDetailPage({ params }: Props) {
  const { code } = await params
  const [countries, routes] = await Promise.all([
    fetchCountries(),
    getCountryInboundRoutes(code),
  ])
  const references = await fetchReferencesForRoutes(routes)
  const investmentPrograms = await fetchInvestmentPrograms(code)

  const name = countries[code]
  if (!name) notFound()

  const counts = countRoutesByStatus(routes)

  const STAT_CARDS = [
    { key: 'vf', label: 'Visa Free', color: STATUS_COLORS.vf },
    { key: 'vo', label: 'Visa On Arrival', color: STATUS_COLORS.vo },
    { key: 'ev', label: 'eVisa', color: STATUS_COLORS.ev },
    { key: 'et', label: 'ETA', color: STATUS_COLORS.et },
    { key: 'vr', label: 'Visa Required', color: STATUS_COLORS.vr },
  ]

  return (
    <div className="max-w-[1100px] mx-auto px-4 md:px-6 py-10 space-y-10">
      {/* Hero */}
      <section className="flex items-center gap-4">
        <FlagImg code={code} size={48} className="rounded" />
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-3xl font-bold text-text">{name}</h1>
            <InvestmentBadge programs={investmentPrograms} code={code} />
          </div>
          <p className="text-sm text-muted mt-1">
            Destination for <span className="text-text font-medium">{routes.length}</span> passports
          </p>
        </div>
      </section>

      {/* Access breakdown */}
<section className="space-y-3">
  <div className="flex h-1 rounded-full overflow-hidden bg-surface">
    {STAT_CARDS.map(({ key, color }) => {
      const pct = (counts[key as keyof typeof counts] / routes.length) * 100
      return pct > 0 ? (
        <div key={key} style={{ width: `${pct}%`, backgroundColor: color }} />
      ) : null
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
          <span className="text-xs text-muted">{label}</span>
          <span className="text-xs text-muted ml-auto">{pct}%</span>
        </div>
      )
    })}
  </div>
</section>

      {/* World map */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-text">Visa map</h2>
        <PassportWorldMap code={code} routes={routes} countries={countries} mode="passport" references={references} />
      </section>

      {/* Passport list */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-text">
          Which passports can enter {name}?
        </h2>
        <DestinationList routes={routes} countries={countries} mode="passport" references={references} />
      </section>
    </div>
  )
}
