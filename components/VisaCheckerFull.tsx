'use client'

import { useState, useMemo, useEffect } from 'react'
import Link from 'next/link'
import type { PassportOption, CountryMap, RouteMetaMap } from '@/lib/types'
import PassportSelect from './PassportSelect'
import StatusBadge from './StatusBadge'
import FlagImg from './FlagImg'
import { STATUS_LABELS } from '@/lib/utils'

interface Props {
  options: PassportOption[]
  matrix: Record<string, Record<string, string[]>>
  routeMeta: RouteMetaMap
  visaFreeCounts: Record<string, number>
  countries: CountryMap
}

export default function VisaCheckerFull({ options, matrix, routeMeta, visaFreeCounts, countries }: Props) {
  const [passportCode, setPassportCode] = useState('')
  const [destCode, setDestCode] = useState('')
  const [result, setResult] = useState<{ status: string; days: string; notes: string; sourceUrl: string; confidence: string } | null>(null)

  useEffect(() => {
    if (!passportCode || !destCode) {
      setResult(null)
      return
    }
    const entry = matrix[passportCode]?.[destCode]
    const meta = routeMeta[`${passportCode}:${destCode}`]
    setResult({
      status: entry?.[0] ?? 'vr',
      days: entry?.[1] ?? '',
      notes: meta?.notes ?? '',
      sourceUrl: meta?.source_url ?? '',
      confidence: meta?.confidence ?? 'unverified',
    })
  }, [passportCode, destCode, matrix, routeMeta])

  // Random visa-free suggestions for this passport
  const suggestions = useMemo(() => {
    if (!passportCode) return []
    const vfDests = Object.entries(matrix[passportCode] ?? {})
      .filter(([, v]) => v[0] === 'vf')
      .map(([code, v]) => ({ code, days: v[1] ?? '' }))
    const shuffled = [...vfDests].sort(() => Math.random() - 0.5)
    return shuffled.slice(0, 3)
  }, [passportCode, matrix])

  const passportName = options.find((o) => o.code === passportCode)?.name
  const destName = options.find((o) => o.code === destCode)?.name

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Inputs */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <PassportSelect
          excludeCode={destCode}
          options={options}
          value={passportCode}
          onChange={setPassportCode}
          placeholder="Passport…"
          className="flex-1"
        />
        <div className="flex items-center justify-center">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="text-muted">
            <path d="M4 10H16M16 10L12 6M16 10L12 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <PassportSelect
          excludeCode={passportCode}
          options={options}
          value={destCode}
          onChange={setDestCode}
          placeholder="Destination…"
          className="flex-1"
        />
      </div>

      {/* Result card */}
      {result && passportName && destName && (
        <div className="p-6 bg-surface border border-border rounded-2xl space-y-4">
          <div className="flex items-center gap-2 text-sm text-muted">
            {/*<FlagImg code={passportCode} size={18} />*/}
            <span className="text-text font-medium">{passportName}</span>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8H13M13 8L9 4M13 8L9 12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            {/*<FlagImg code={destCode} size={18} />*/}
            <span className="text-text font-medium">{destName}</span>
          </div>

          <div>
            <StatusBadge status={result.status} days={result.days} size="md" />
          </div>

          {result.days && result.days !== '0' && (
            <p className="text-sm text-muted">Stay up to <span className="text-text font-medium">{result.days} days</span> without a visa.</p>
          )}

          {result.notes && (
            <div className="pt-2 border-t border-border">
              <p className="text-xs font-medium text-muted uppercase tracking-wide mb-1.5 pt-3">Conditions</p>
              <p className="text-sm text-muted leading-relaxed">{result.notes}</p>
            </div>
          )}

          {result.sourceUrl && (
            <div className="flex items-center gap-2 text-xs text-muted/70">
              <a href={result.sourceUrl} target="_blank" rel="noopener noreferrer" className="hover:text-muted transition-colors underline underline-offset-2">
                Source
              </a>
              {result.confidence !== 'unverified' && (
                <span className="capitalize">· {result.confidence}</span>
              )}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2 pt-2">
            <Link
              href={`/passport/${passportCode}`}
              className="flex items-center gap-2 px-4 py-2.5 bg-surface2 border border-border rounded-xl text-sm text-muted hover:text-text transition-colors"
            >
              View {passportName} passport
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 6H10M10 6L7 3M10 6L7 9" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </Link>
            <Link
              href={`/country/${destCode}`}
              className="flex items-center gap-2 px-4 py-2.5 bg-surface2 border border-border rounded-xl text-sm text-muted hover:text-text transition-colors"
            >
              View {destName} as destination
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 6H10M10 6L7 3M10 6L7 9" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </Link>
          </div>
        </div>
      )}

      {/* Suggestions */}
      {suggestions.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm text-muted">Visa-free destinations for {passportName}:</p>
          <div className="flex flex-col sm:flex-row gap-2">
            {suggestions.map(({ code, days }) => (
              <button
                key={code}
                onClick={() => { setDestCode(code); setResult(null) }}
                className="flex items-center gap-2 px-4 py-2.5 bg-surface border border-border rounded-xl text-sm text-muted hover:text-text hover:border-accent/40 transition-colors"
              >
                <FlagImg code={code} size={16} />
                {countries[code] ?? code}
                {days && days !== '0' && <span className="opacity-60">· {days}d</span>}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
