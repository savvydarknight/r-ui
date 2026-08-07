'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import type { PassportOption, CountryMap } from '@/lib/types'
import PassportSelect from './PassportSelect'
import StatusBadge from './StatusBadge'
import FlagImg from './FlagImg'
import ConditionText from './ConditionText'

interface Props {
  options: PassportOption[]
  countries: CountryMap
}

interface CheckResult {
  status: string
  days: string
  notes: string
  sourceUrl: string
  confidence: string
  reciprocity: string
  footnoteIds: string
  references: Record<string, string>
}

export default function VisaCheckerFull({ options, countries }: Props) {
  const [passportCode, setPassportCode] = useState('')
  const [destCode, setDestCode] = useState('')
  const [result, setResult] = useState<CheckResult | null>(null)
  const [suggestions, setSuggestions] = useState<{ code: string; days: string }[]>([])

  useEffect(() => {
    if (!passportCode || !destCode) {
      setResult(null)
      return
    }
    let cancelled = false
    fetch(`/api/check?passport=${passportCode}&dest=${destCode}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setResult(data)
      })
    return () => {
      cancelled = true
    }
  }, [passportCode, destCode])

  useEffect(() => {
    if (!passportCode) {
      setSuggestions([])
      return
    }
    let cancelled = false
    fetch(`/api/check?passport=${passportCode}`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return
        const all = data.visaFreeDestinations ?? []
        const shuffled = [...all].sort(() => Math.random() - 0.5)
        setSuggestions(shuffled.slice(0, 3))
      })
    return () => {
      cancelled = true
    }
  }, [passportCode])

  const passportName = options.find((o) => o.code === passportCode)?.name
  const destName = options.find((o) => o.code === destCode)?.name

  return (
    <div className="space-y-6 max-w-2xl">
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

      {result && passportName && destName && (
        <div className="p-6 bg-surface border border-border rounded-2xl space-y-4">
          <div className="flex items-center gap-2 text-sm text-muted">
            <span className="text-text font-medium">{passportName}</span>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8H13M13 8L9 4M13 8L9 12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <span className="text-text font-medium">{destName}</span>
          </div>

          <div>
            <StatusBadge status={result.status} days={result.days} size="md" />
          </div>

          {result.notes && (
            <div className="pt-2 border-t border-border">
              <p className="text-xs font-medium text-muted uppercase tracking-wide mb-1.5 pt-3">Conditions</p>
              <ConditionText notes={result.notes} sourceUrl={result.sourceUrl} reciprocity={result.reciprocity} footnoteIds={result.footnoteIds} references={result.references} />
              {result.confidence !== 'unverified' && (
                <span className="inline-block mt-1.5 text-xs text-muted/70 capitalize">{result.confidence}</span>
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
