import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { fetchCountries, fetchInvestmentProgramsByType } from '@/lib/data'
import MobilityDossier from '@/components/MobilityDossier'

interface Props {
  params: Promise<{ code: string }>
}

const ACCENT = '#2AA187'

export async function generateStaticParams() {
  const programs = await fetchInvestmentProgramsByType('residency')
  return Object.keys(programs).map((code) => ({ code }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params
  const [countries, programs] = await Promise.all([fetchCountries(), fetchInvestmentProgramsByType('residency')])
  const name = countries[code]
  if (!name || !programs[code]) return {}
  return {
    title: `${name} — Residency by Investment | Passe`,
    description: `Residency by investment in ${name}: cost, timeline, due diligence, and family inclusion.`,
  }
}

export default async function ResidencyDetailPage({ params }: Props) {
  const { code } = await params
  const [countries, programs] = await Promise.all([fetchCountries(), fetchInvestmentProgramsByType('residency')])

  const name = countries[code]
  const list = programs[code]
  if (!name || !list || list.length === 0) notFound()

  return (
    <div className="max-w-[720px] mx-auto px-4 md:px-6 py-14">
      <Link href="/mobility/residency" className="text-xs text-muted hover:text-text">← Residency by Investment</Link>
      <div className="mt-8">
        <MobilityDossier programs={list} countryName={name} code={code} accent={ACCENT} accentClass="text-seal-residency border-seal-residency/40 hover:border-seal-residency" />
      </div>
    </div>
  )
}
