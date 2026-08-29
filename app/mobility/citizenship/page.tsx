import type { Metadata } from 'next'
import Link from 'next/link'
import { fetchCountries, fetchInvestmentProgramsByType } from '@/lib/data'
import SealEmblem from '@/components/SealEmblem'
import MobilityLedger from '@/components/MobilityLedger'

export const metadata: Metadata = {
  title: 'Citizenship by Investment | Passe',
  description: 'Sovereign programs granting a second passport in exchange for qualifying investment, ranked by cost and processing time.',
}

const ACCENT = '#8C3A47'

export default async function CitizenshipIndexPage() {
  const [countries, programs] = await Promise.all([
    fetchCountries(),
    fetchInvestmentProgramsByType('citizenship'),
  ])

  return (
    <div className="max-w-[900px] mx-auto px-4 md:px-6 py-14">
      <Link href="/mobility" className="text-xs text-muted hover:text-text">← Global Mobility</Link>

      <div className="flex items-center gap-5 mt-6 mb-12">
        <SealEmblem color={ACCENT} size={56} />
        <div>
          <p className="text-xs tracking-widest uppercase" style={{ color: ACCENT }}>Citizenship by Investment</p>
          <h1 className="font-serif text-3xl md:text-4xl text-text mt-1">Second Passports, By Design</h1>
        </div>
      </div>

      <MobilityLedger branch="citizenship" programs={programs} countries={countries} accent={ACCENT} />
    </div>
  )
}
