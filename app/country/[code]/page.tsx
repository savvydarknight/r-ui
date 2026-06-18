import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { fetchCountries, getCountryInboundRoutes } from '@/lib/data'
import { countRoutesByStatus } from '@/lib/utils'
import FlagImg from '@/components/FlagImg'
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
  const countries = await fetchCountries()
  const name = countries[code]
  if (!name) return {}
  return {
    title: `${name} — Destination Access | Passport Index`,
    description: `See which passports can enter ${name} visa-free, on arrival, or with an eVisa.`,
  }
}

export default async function CountryDetailPage({ params }: Props) {
  const { code } = await params
  const [countries, routes] = await Promise.all([
    fetchCountries(),
    getCountryInboundRoutes(code),
  ])

  const name = countries[code]
  if (!name) notFound()

  const counts = countRoutesByStatus(routes)

  const STAT_CARDS = [
    { key: 'vf', label: 'Visa Free', color: '#3fb950' },
    { key: 'vo', label: 'On Arrival', color: '#d29922' },
    { key: 'ev', label: 'eVisa', color: '#a371f7' },
    { key: 'et', label: 'ETA', color: '#58a6ff' },
    { key: 'vr', label: 'Visa Required', color: '#f85149' },
  ]

  return (
    <div className="max-w-[1100px] mx-auto px-4 md:px-6 py-10 space-y-10">
      {/* Hero */}
      <section className="flex items-center gap-4">
        <FlagImg code={code} size={48} className="rounded" />
        <div>
          <h1 className="text-3xl font-bold text-[#e6edf3]">{name}</h1>
          <p className="text-sm text-[#7d8590] mt-1">
            Destination for <span className="text-[#e6edf3] font-medium">{routes.length}</span> passports
          </p>
        </div>
      </section>

      {/* Access breakdown cards */}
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

      {/* Passport list */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-[#e6edf3]">
          Which passports can enter {name}?
        </h2>
        <DestinationList routes={routes} countries={countries} mode="passport" />
      </section>
    </div>
  )
}
