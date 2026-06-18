'use client'

import { useState } from 'react'
import type { PassportOption } from '@/lib/types'
import PassportSelect from './PassportSelect'
import StatusBadge from './StatusBadge'
import FlagImg from './FlagImg'
import { STATUS_LABELS } from '@/lib/utils'

interface VisaCheckerWidgetProps {
  options: PassportOption[]
  matrix: Record<string, Record<string, string[]>>
}

export default function VisaCheckerWidget({ options, matrix }: VisaCheckerWidgetProps) {
  const [passportCode, setPassportCode] = useState('')
  const [destCode, setDestCode] = useState('')
  const [result, setResult] = useState<{ status: string; days: string } | null>(null)

  function check() {
    if (!passportCode || !destCode) return
    const entry = matrix[passportCode]?.[destCode]
    if (entry) {
      setResult({ status: entry[0] ?? 'vr', days: entry[1] ?? '' })
    } else {
      setResult({ status: 'vr', days: '' })
    }
  }

  const passportName = options.find((o) => o.code === passportCode)?.name
  const destName = options.find((o) => o.code === destCode)?.name

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <PassportSelect
          excludeCode={destCode}
          options={options}
          value={passportCode}
          onChange={setPassportCode}
          placeholder="Passport country…"
          className="flex-1"
        />
        <div className="flex items-center justify-center">
          <ArrowIcon />
        </div>
        <PassportSelect
          excludeCode={passportCode}
          options={options}
          value={destCode}
          onChange={setDestCode}
          placeholder="Destination…"
          className="flex-1"
        />
        <button
          onClick={check}
          disabled={!passportCode || !destCode}
          className="px-6 py-3 bg-[#2f81f7] text-white rounded-xl text-sm font-medium hover:bg-[#388bfd] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Check
        </button>
      </div>

      {result && passportName && destName && (
        <div className="p-5 bg-[#161b22] border border-[#30363d] rounded-xl space-y-3">
          <div className="flex items-center gap-2 text-sm text-[#7d8590]">
            <FlagImg code={passportCode} size={16} />
            <span>{passportName}</span>
            <span>→</span>
            <FlagImg code={destCode} size={16} />
            <span>{destName}</span>
          </div>
          <div>
            <StatusBadge status={result.status} days={result.days} size="md" />
          </div>
          {result.days && result.days !== '0' && (
            <p className="text-sm text-[#7d8590]">Up to {result.days} days</p>
          )}
        </div>
      )}
    </div>
  )
}

function ArrowIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="text-[#7d8590]">
      <path d="M4 10H16M16 10L12 6M16 10L12 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
