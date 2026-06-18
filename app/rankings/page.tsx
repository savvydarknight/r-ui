import type { Metadata } from 'next'
import { fetchCountries, fetchRankings, fetchMatrix } from '@/lib/data'
import { countRoutesByStatus } from '@/lib/utils'
import type { Route } from '@/lib/types'
import RankingsTable from '@/components/RankingsTable'

export const metadata: Metadata = {
  title: 'Passport Rankings | Passport Index',
  description: 'Sortable rankings of all 199 passports by mobility score, visa-free access, and more.',
}

export default async function RankingsPage() {
  const [countries, rankings, matrix] = await Promise.all([
    fetchCountries(),
    fetchRankings(),
    fetchMatrix(),
  ])

  const rows = rankings.map((entry) => {
    const destinations = matrix[entry.passport] ?? {}
    const routes: Route[] = Object.entries(destinations).map(([dest, statuses]) => ({
      passport: entry.passport,
      destination: dest,
      status: (statuses[0] ?? 'vr') as Route['status'],
      days: statuses[1] ?? '',
    }))
    return {
      ...entry,
      counts: countRoutesByStatus(routes),
    }
  })

  return (
    <div className="max-w-[1100px] mx-auto px-4 md:px-6 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#e6edf3]">Passport Rankings</h1>
        <p className="text-sm text-[#7d8590] mt-1">All 199 passports ranked by mobility score</p>
      </div>

      <RankingsTable rows={rows} countries={countries} />
    </div>
  )
}
