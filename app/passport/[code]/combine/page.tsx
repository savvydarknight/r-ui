import { Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { fetchCountries, fetchMatrix, getPassportOptions } from '@/lib/data'
import PassportCombinePanel from '@/components/PassportCombinePanel'

interface Props {
  params: Promise<{ code: string }>
}

export const metadata: Metadata = {
  title: 'Combine Passports | Passport Index',
}

export default async function PassportCombinePage({ params }: Props) {
  const { code } = await params
  const [countries, matrix, options] = await Promise.all([
    fetchCountries(),
    fetchMatrix(),
    getPassportOptions(),
  ])

  const name = countries[code]
  if (!name) notFound()

  return (
    <div className="max-w-[700px] mx-auto px-4 md:px-6 py-10 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#e6edf3]">Combine with {name}</h1>
        <p className="text-sm text-[#7d8590] mt-1">
          Add up to 5 passports to see combined mobility — total reachable destinations and what each one uniquely unlocks.
        </p>
      </div>
      <Suspense fallback={null}>
        <PassportCombinePanel baseCode={code} countries={countries} options={options} matrix={matrix} />
      </Suspense>
    </div>
  )
}
