import type { Metadata } from 'next'
import { fetchCountries, fetchMatrix, fetchVisaFreeCounts } from '@/lib/data'
import VisaCheckerFull from '@/components/VisaCheckerFull'

export const metadata: Metadata = {
  title: 'Visa Checker | Passport Index',
  description: 'Instantly check visa requirements for any passport-destination pair.',
}

export default async function VisaCheckerPage() {
  const [countries, matrix, visaFreeCounts] = await Promise.all([
    fetchCountries(),
    fetchMatrix(),
    fetchVisaFreeCounts(),
  ])

  const options = Object.entries(countries)
    .map(([code, name]) => ({ code, name }))
    .sort((a, b) => a.name.localeCompare(b.name))

  return (
    <div className="max-w-[1100px] mx-auto px-4 md:px-6 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#e6edf3]">Visa Checker</h1>
        <p className="text-sm text-[#7d8590] mt-1">Instantly check requirements for any passport-destination pair</p>
      </div>
      <VisaCheckerFull options={options} matrix={matrix} visaFreeCounts={visaFreeCounts} countries={countries} />
    </div>
  )
}
