import type { Metadata } from 'next'
import { Suspense } from 'react'
import { fetchCountries, fetchRankings, fetchScores, fetchVisaFreeCounts, fetchMatrix } from '@/lib/data'
import ComparePanel from '@/components/ComparePanel'

export const metadata: Metadata = {
  title: 'Compare Passports | Passport Index',
  description: 'Side-by-side passport comparison. See where two passports agree and differ on visa-free access.',
}

export default async function ComparePage() {
  const [countries, rankings, scores, visaFreeCounts, matrix] = await Promise.all([
    fetchCountries(),
    fetchRankings(),
    fetchScores(),
    fetchVisaFreeCounts(),
    fetchMatrix(),
  ])

  const options = Object.entries(countries)
    .map(([code, name]) => ({ code, name }))
    .sort((a, b) => a.name.localeCompare(b.name))

  return (
    <div className="max-w-[1100px] mx-auto px-4 md:px-6 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#e6edf3]">Compare Passports</h1>
        <p className="text-sm text-[#7d8590] mt-1">Side-by-side visa access comparison for any two passports</p>
      </div>

      <Suspense fallback={<div className="text-sm text-[#7d8590]">Loading…</div>}>
        <ComparePanel
          options={options}
          countries={countries}
          rankings={rankings}
          scores={scores}
          visaFreeCounts={visaFreeCounts}
          matrix={matrix}
        />
      </Suspense>
    </div>
  )
}
