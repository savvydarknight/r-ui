import type { Metadata } from 'next'
import { fetchCountries, fetchAllInvestmentPrograms } from '@/lib/data'
import MobilityList from '@/components/MobilityList'

export const metadata: Metadata = {
  title: 'Global Mobility — Citizenship & Residency by Investment | Passe',
  description: 'Countries offering citizenship by investment (CBI) or residency by investment (RBI, golden visas), with cost, timeline, and requirements.',
}

export default async function MobilityPage() {
  const [countries, programs] = await Promise.all([
    fetchCountries(),
    fetchAllInvestmentPrograms(),
  ])

  return (
    <div className="max-w-[1100px] mx-auto px-4 md:px-6 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-text">Global Mobility</h1>
        <p className="text-sm text-muted mt-1">
          {Object.keys(programs).length} countries offering citizenship or residency by investment
        </p>
      </div>

      <MobilityList programs={programs} countries={countries} />
    </div>
  )
}
