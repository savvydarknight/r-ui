'use client'

import { useRouter } from 'next/navigation'
import type { PassportOption } from '@/lib/types'
import PassportSelect from './PassportSelect'

export default function HomePassportSearch({ options }: { options: PassportOption[] }) {
  const router = useRouter()

  return (
    <PassportSelect
      options={options}
      value=""
      onChange={(code) => router.push(`/passport/${code}`)}
      placeholder="Search or select your passport…"
      slow
    />
  )
}
