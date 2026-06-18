'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import type { PassportOption, CountryMap, RankEntry } from '@/lib/types'
import PassportSelect from './PassportSelect'
import FlagImg from './FlagImg'
import StatusBadge from './StatusBadge'

interface Props {
  options: PassportOption[]
  countries: CountryMap
  rankings: RankEntry[]
  scores: Record<string, number>
  visaFreeCounts: Record<string, number>
}

type Matrix = Record<string, Record<string, string[]>>

export default function ComparePanel({ options, countries, rankings, scores, visaFreeCounts }: Props) {
  const searchParams = useSearchParams()
  const router = useRouter()

  const [codeA, setCodeA] = useState(searchParams?.get('a') ?? 'KE')
  const [codeB, setCodeB] = useState(searchParams?.get('b') ?? 'US')
  const [matrix, setMatrix] = useState<Matrix>({})
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!codeA || !codeB) return
    setLoading(true)
    fetch('https://raw.githubusercontent.com/cictehro/passport-index/main/data/passport_matrix.json')
      .then((r) => r.json())
      .then((data) => { setMatrix(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  function updateURL(a: string, b: string) {
    router.replace(`/compare?a=${a}&b=${b}`, { scroll: false })
  }

  function handleA(code: string) { setCodeA(code); updateURL(code, codeB) }
  function handleB(code: string) { setCodeB(code); updateURL(codeA, code) }

  const rankA = rankings.find((r) => r.passport === codeA)
  const rankB = rankings.find((r) => r.passport === codeB)
  const scoreA = scores[codeA] ?? 0
  const scoreB = scores[codeB] ?? 0
  const vfA = visaFreeCounts[codeA] ?? 0
  const vfB = visaFreeCounts[codeB] ?? 0
  const nameA = countries[codeA] ?? codeA
  const nameB = countries[codeB] ?? codeB

  const destA = Object.keys(matrix[codeA] ?? {})
  const destB = Object.keys(matrix[codeB] ?? {})
  const vfDestA = destA.filter((d) => matrix[codeA]?.[d]?.[0] === 'vf')
  const vfDestB = destB.filter((d) => matrix[codeB]?.[d]?.[0] === 'vf')

  const bothVF = vfDestA.filter((d) => vfDestB.includes(d))
  const onlyA = vfDestA.filter((d) => !vfDestB.includes(d))
  const onlyB = vfDestB.filter((d) => !vfDestA.includes(d))
  const neitherCount = Object.keys(countries).length - new Set([...vfDestA, ...vfDestB]).size

  const statRows = [
    { label: 'Rank', a: rankA?.rank ? `#${rankA.rank}` : '—', b: rankB?.rank ? `#${rankB.rank}` : '—', aVal: rankA?.rank ?? 999, bVal: rankB?.rank ?? 999, lowerBetter: true },
    { label: 'Score', a: String(scoreA), b: String(scoreB), aVal: scoreA, bVal: scoreB, lowerBetter: false },
    { label: 'Visa Free', a: String(vfA), b: String(vfB), aVal: vfA, bVal: vfB, lowerBetter: false },
  ]

  function share() {
    const url = `${window.location.origin}/compare?a=${codeA}&b=${codeB}`
    navigator.clipboard.writeText(url).catch(() => {})
  }

  return (
    <div className="space-y-8">
      {/* Selectors */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
        <PassportSelect options={options} value={codeA} onChange={handleA} className="flex-1" />
        <span className="text-center text-[#7d8590] font-medium">vs</span>
        <PassportSelect options={options} value={codeB} onChange={handleB} className="flex-1" />
        <button
          onClick={share}
          className="px-4 py-3 bg-[#21262d] border border-[#30363d] text-[#7d8590] rounded-xl text-sm hover:text-[#e6edf3] transition-colors"
        >
          Share
        </button>
      </div>

      {/* Stats comparison */}
      <div className="bg-[#161b22] border border-[#30363d] rounded-xl overflow-hidden">
        <div className="grid grid-cols-3 border-b border-[#30363d]">
          <div className="px-4 py-3 text-xs text-[#7d8590] font-medium">Metric</div>
          <div className="px-4 py-3 flex items-center gap-2 border-l border-[#30363d]">
            <FlagImg code={codeA} size={16} />
            <span className="text-sm font-medium text-[#e6edf3] truncate">{nameA}</span>
          </div>
          <div className="px-4 py-3 flex items-center gap-2 border-l border-[#30363d]">
            <FlagImg code={codeB} size={16} />
            <span className="text-sm font-medium text-[#e6edf3] truncate">{nameB}</span>
          </div>
        </div>
        {statRows.map(({ label, a, b, aVal, bVal, lowerBetter }) => {
          const aWins = lowerBetter ? aVal < bVal : aVal > bVal
          const bWins = lowerBetter ? bVal < aVal : bVal > aVal
          return (
            <div key={label} className="grid grid-cols-3 border-b border-[#30363d]/50">
              <div className="px-4 py-3 text-sm text-[#7d8590]">{label}</div>
              <div className={`px-4 py-3 border-l border-[#30363d]/50 text-sm font-semibold ${aWins ? 'text-[#3fb950]' : 'text-[#e6edf3]'}`}>
                {a}
              </div>
              <div className={`px-4 py-3 border-l border-[#30363d]/50 text-sm font-semibold ${bWins ? 'text-[#3fb950]' : 'text-[#e6edf3]'}`}>
                {b}
              </div>
            </div>
          )
        })}
      </div>

      {/* Visa-free breakdown */}
      {!loading && matrix[codeA] && (
        <div className="space-y-3">
          <CompareSection
            title={`Both get Visa Free`}
            count={bothVF.length}
            codes={bothVF}
            countries={countries}
          />
          <CompareSection
            title={`Only ${nameA} gets Visa Free`}
            count={onlyA.length}
            codes={onlyA}
            countries={countries}
          />
          <CompareSection
            title={`Only ${nameB} gets Visa Free`}
            count={onlyB.length}
            codes={onlyB}
            countries={countries}
          />
        </div>
      )}
      {loading && (
        <div className="text-sm text-[#7d8590] text-center py-8">Loading comparison data…</div>
      )}
    </div>
  )
}

function CompareSection({ title, count, codes, countries }: { title: string; count: number; codes: string[]; countries: CountryMap }) {
  const [open, setOpen] = useState(true)
  return (
    <div className="bg-[#161b22] border border-[#30363d] rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-[#21262d] transition-colors"
      >
        <span className="text-sm font-medium text-[#e6edf3]">
          {title} <span className="text-[#7d8590] font-normal">({count})</span>
        </span>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className={`text-[#7d8590] transition-transform ${open ? 'rotate-180' : ''}`}>
          <path d="M3 5L7 9L11 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <div className="px-5 pb-4 flex flex-wrap gap-2">
          {codes.slice(0, 60).map((code) => (
            <a
              key={code}
              href={`/country/${code}`}
              className="flex items-center gap-1.5 px-2.5 py-1 bg-[#21262d] border border-[#30363d] rounded-lg text-xs text-[#e6edf3] hover:border-[#2f81f7]/50 transition-colors"
            >
              <FlagImg code={code} size={12} />
              {countries[code] ?? code}
            </a>
          ))}
          {codes.length > 60 && (
            <span className="px-2.5 py-1 text-xs text-[#7d8590]">+{codes.length - 60} more</span>
          )}
        </div>
      )}
    </div>
  )
}
