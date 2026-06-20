'use client'

import { useState, useMemo } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import type { PassportOption, CountryMap, RankEntry } from '@/lib/types'
import { countRoutesByStatus } from '@/lib/utils'
import type { Route } from '@/lib/types'
import PassportSelect from './PassportSelect'
import FlagImg from './FlagImg'

type Matrix = Record<string, Record<string, string[]>>

interface Props {
  options: PassportOption[]
  countries: CountryMap
  rankings: RankEntry[]
  scores: Record<string, number>
  visaFreeCounts: Record<string, number>
  matrix: Matrix
}

export default function ComparePanel({ options, countries, rankings, scores, visaFreeCounts, matrix }: Props) {
  const searchParams = useSearchParams()
  const router = useRouter()

  const [codeA, setCodeA] = useState(searchParams?.get('a') ?? 'KE')
  const [codeB, setCodeB] = useState(searchParams?.get('b') ?? 'US')

  function updateURL(a: string, b: string) {
    router.replace(`/compare?a=${a}&b=${b}`, { scroll: false })
  }

  function handleA(code: string) { setCodeA(code); updateURL(code, codeB) }
  function handleB(code: string) { setCodeB(code); updateURL(codeA, code) }

  const rankA = rankings.find((r) => r.passport === codeA)
  const rankB = rankings.find((r) => r.passport === codeB)
  const nameA = countries[codeA] ?? codeA
  const nameB = countries[codeB] ?? codeB

  // Compute status counts from matrix for both passports
  const routesA: Route[] = Object.entries(matrix[codeA] ?? {}).map(([dest, statuses]) => ({
    passport: codeA, destination: dest,
    status: (statuses[0] ?? 'vr') as Route['status'],
    days: statuses[1] ?? '',
  }))
  const routesB: Route[] = Object.entries(matrix[codeB] ?? {}).map(([dest, statuses]) => ({
    passport: codeB, destination: dest,
    status: (statuses[0] ?? 'vr') as Route['status'],
    days: statuses[1] ?? '',
  }))
  
  const countsA = countRoutesByStatus(routesA)
const countsB = countRoutesByStatus(routesB)
  
  const reachA = routesA.length ? Math.round(((routesA.length - countsA.vr) / routesA.length) * 100) : 0
const reachB = routesB.length ? Math.round(((routesB.length - countsB.vr) / routesB.length) * 100) : 0

const statRows = [
  { label: 'Rank', a: rankA?.rank ? `#${rankA.rank}` : '—', b: rankB?.rank ? `#${rankB.rank}` : '—', aVal: rankA?.rank ?? 999, bVal: rankB?.rank ?? 999, lowerBetter: true },
  { label: 'Score', a: String(scores[codeA] ?? 0), b: String(scores[codeB] ?? 0), aVal: scores[codeA] ?? 0, bVal: scores[codeB] ?? 0, lowerBetter: false },
  { label: 'Visa Free', a: String(countsA.vf), b: String(countsB.vf), aVal: countsA.vf, bVal: countsB.vf, lowerBetter: false },
  { label: 'On Arrival', a: String(countsA.vo), b: String(countsB.vo), aVal: countsA.vo, bVal: countsB.vo, lowerBetter: false },
  { label: 'eVisa', a: String(countsA.ev), b: String(countsB.ev), aVal: countsA.ev, bVal: countsB.ev, lowerBetter: false },
  { label: 'ETA', a: String(countsA.et), b: String(countsB.et), aVal: countsA.et, bVal: countsB.et, lowerBetter: false },
  { label: 'Visa Required', a: String(countsA.vr), b: String(countsB.vr), aVal: countsA.vr, bVal: countsB.vr, lowerBetter: true },
  { label: 'Global Reach', a: `${reachA}%`, b: `${reachB}%`, aVal: reachA, bVal: reachB, lowerBetter: false },
]

  const vfDestA = routesA.filter((r) => r.status === 'vf').map((r) => r.destination)
  const vfDestB = routesB.filter((r) => r.status === 'vf').map((r) => r.destination)
  const allDests = new Set([...Object.keys(matrix[codeA] ?? {}), ...Object.keys(matrix[codeB] ?? {})].filter((d) => d !== codeA && d !== codeB))

  const bothVF = vfDestA.filter((d) => vfDestB.includes(d))
  const onlyA = vfDestA.filter((d) => !vfDestB.includes(d))
  const onlyB = vfDestB.filter((d) => !vfDestA.includes(d))
  const vfSet = new Set([...vfDestA, ...vfDestB])
  const neither = [...allDests].filter((d) => !vfSet.has(d))

  function share() {
    const url = `${window.location.origin}/compare?a=${codeA}&b=${codeB}`
    navigator.clipboard.writeText(url).catch(() => {})
  }

  return (
    <div className="space-y-8">
      {/* Selectors */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
        <PassportSelect excludeCode={codeB} options={options} value={codeA} onChange={handleA} className="flex-1" />
        <span className="text-center text-[#7d8590] font-medium">vs</span>
        <PassportSelect excludeCode={codeA} options={options} value={codeB} onChange={handleB} className="flex-1" />
        <button
          onClick={share}
          className="px-4 py-3 bg-[#21262d] border border-[#30363d] text-[#7d8590] rounded-xl text-sm hover:text-[#e6edf3] transition-colors"
        >
          Share
        </button>
      </div>

      {/* Stats comparison */}
      <div className="bg-[#161b22] border border-[#30363d] rounded-xl overflow-hidden">
        <div className="grid grid-cols-[120px_1fr_1fr] border-b border-[#30363d]">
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
            <div key={label} className="grid grid-cols-[120px_1fr_1fr] border-b border-[#30363d]/50 last:border-0">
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

      {/* Visa-free breakdown — 4 sections */}
      <div className="space-y-3">
        <CompareSection title="Both get Visa Free" count={bothVF.length} codes={bothVF} countries={countries} />
        <CompareSection title={`Only ${nameA} gets Visa Free`} count={onlyA.length} codes={onlyA} countries={countries} />
        <CompareSection title={`Only ${nameB} gets Visa Free`} count={onlyB.length} codes={onlyB} countries={countries} />
        <CompareSection title="Neither gets Visa Free" count={neither.length} codes={neither} countries={countries} defaultOpen={false} />
      </div>
    </div>
  )
}

// #5 — Show all toggle instead of hard cap
function CompareSection({
  title, count, codes, countries, defaultOpen = true
}: {
  title: string; count: number; codes: string[]; countries: CountryMap; defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  const [showAll, setShowAll] = useState(false)
  const CAP = 60
  const visible = showAll ? codes : codes.slice(0, CAP)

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
        <div className="px-5 pb-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            {visible.map((code) => (
              <a
                key={code}
                href={`/country/${code}`}
                className="flex items-center gap-1.5 px-2.5 py-1 bg-[#21262d] border border-[#30363d] rounded-lg text-xs text-[#e6edf3] hover:border-[#2f81f7]/50 transition-colors"
              >
                <FlagImg code={code} size={12} />
                {countries[code] ?? code}
              </a>
            ))}
          </div>
          {codes.length > CAP && (
            <button
              onClick={() => setShowAll((s) => !s)}
              className="text-xs text-[#7d8590] hover:text-[#2f81f7] transition-colors"
            >
              {showAll ? 'Show less' : `Show all ${codes.length}`}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
