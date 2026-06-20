'use client'

import { useMemo, useState } from 'react'
import type { CountryMap, Matrix, PassportOption } from '@/lib/types'
import { STATUS_LABELS, STATUS_COLORS } from '@/lib/utils'
import FlagImg from './FlagImg'
import PassportSelect from './PassportSelect'

interface Props {
  baseCode: string
  countries: CountryMap
  options: PassportOption[]
  matrix: Matrix
}

const MAX_PASSPORTS = 5

// Ease ranking used to pick the "best" route into a destination when more
// than one passport in the set can reach it. Higher = easier entry.
const EASE: Record<string, number> = { vf: 4, vo: 3, et: 2, ev: 1, vr: 0 }
const STATUS_ORDER: ('vf' | 'vo' | 'ev' | 'et')[] = ['vf', 'vo', 'ev', 'et']

export default function PassportCombinePanel({ baseCode, countries, options, matrix }: Props) {
  const [selected, setSelected] = useState<string[]>([baseCode])

  // Computed incrementally in selection order so each passport's marginal
  // ("global unlock") contribution can be attributed correctly.
  const { totals, unlocks } = useMemo(() => {
  const homeSet = new Set(selected)
  const bestByDest: Record<string, string> = {}
  const unlockLists: Record<string, string[]> = {}

  selected.forEach((code) => {
    const routes = matrix[code] ?? {}
    const newDests: string[] = []
    Object.entries(routes).forEach(([dest, statusArr]) => {
      if (homeSet.has(dest)) return // skip — you already hold this passport
      const status = statusArr[0] ?? 'vr'
      const prev = bestByDest[dest] ?? 'vr'
      const wasAccessible = prev !== 'vr'
      if (EASE[status] > (EASE[prev] ?? 0)) {
        bestByDest[dest] = status
      }
      const nowAccessible = (bestByDest[dest] ?? 'vr') !== 'vr'
      if (!wasAccessible && nowAccessible) newDests.push(dest)
    })
    unlockLists[code] = newDests.sort((a, b) =>
      (countries[a] ?? a).localeCompare(countries[b] ?? b)
    )
  })

  const totals: Record<string, number> = { vf: 0, vo: 0, ev: 0, et: 0, vr: 0 }
  Object.values(bestByDest).forEach((status) => {
    totals[status] = (totals[status] ?? 0) + 1
  })

  return { totals, unlocks: unlockLists }
}, [selected, matrix, countries])

  const availableOptions = options.filter((o) => !selected.includes(o.code))

  function addPassport(code: string) {
    if (!code || selected.includes(code) || selected.length >= MAX_PASSPORTS) return
    setSelected((s) => [...s, code])
  }

  function removePassport(code: string) {
    if (code === baseCode) return
    setSelected((s) => s.filter((c) => c !== code))
  }

  return (
    <div className="space-y-6">
      {selected.length < MAX_PASSPORTS && (
        <PassportSelect
          options={availableOptions}
          value=""
          onChange={addPassport}
          placeholder={`Add a passport (${selected.length}/${MAX_PASSPORTS})…`}
        />
      )}

      {/* Combined totals */}
      <div className="flex items-center justify-between gap-2 py-3 border-y border-[#30363d] overflow-x-auto scrollbar-hide">
        {STATUS_ORDER.map((key) => (
          <div key={key} className="flex flex-col items-center gap-0.5 shrink-0 px-2">
            <span className="text-xl font-bold" style={{ color: STATUS_COLORS[key] }}>
              {totals[key] ?? 0}
            </span>
            <span className="text-[11px] text-[#7d8590]">{STATUS_LABELS[key]}</span>
          </div>
        ))}
      </div>

      {/* Per-passport unlock table */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-[#e6edf3]">Global unlocks per passport</h3>
        <p className="text-xs text-[#7d8590]">
          New visa-free, on-arrival, eVisa, or ETA destinations each passport adds that weren't already covered by the others. Click a passport to remove it.
        </p>
        <div className="flex gap-px overflow-x-auto scrollbar-hide bg-[#30363d] border border-[#30363d] rounded-xl">
          {selected.map((code) => (
            <div key={code} className="flex-1 min-w-[140px] bg-[#0d1117] flex flex-col">
              <button
                onClick={() => removePassport(code)}
                disabled={code === baseCode}
                className={`flex items-center gap-2 px-3 py-2.5 border-b border-[#30363d] text-left ${
                  code === baseCode ? 'cursor-default' : 'hover:bg-[#161b22] cursor-pointer'
                }`}
              >
                <FlagImg code={code} size={16} />
                <span className="flex-1 min-w-0 text-sm text-[#e6edf3] truncate">{countries[code] ?? code}</span>
                <span className="text-sm font-semibold text-[#2f81f7] shrink-0">+{unlocks[code]?.length ?? 0}</span>
              </button>
              <div className="flex-1 px-3 py-2 space-y-1.5 max-h-80 overflow-y-auto">
                {(unlocks[code] ?? []).map((dest) => (
                  <div key={dest} className="text-xs text-[#7d8590] truncate">
                    {countries[dest] ?? dest}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
