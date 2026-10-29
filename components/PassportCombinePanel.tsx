'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import type { CountryMap, Matrix, PassportOption, Route } from '@/lib/types'
import { STATUS_LABELS, STATUS_COLORS, UNSCORED_DESTINATION_CODES } from '@/lib/utils'
import FlagImg from './FlagImg'
import PassportSelect from './PassportSelect'
import PassportWorldMap from './PassportWorldMap'
import Button from './Button'

interface Props {
  baseCode: string
  countries: CountryMap
  options: PassportOption[]
  matrix: Matrix
}

const MAX_PASSPORTS = 5
const EASE: Record<string, number> = { vf: 5, et: 4, vo: 3, ev: 2, vr: 1 }
const STATUS_ORDER: ('vf' | 'vo' | 'ev' | 'et')[] = ['vf', 'vo', 'ev', 'et']
const isBlocked = (status: string) => status === 'vr'

export default function PassportCombinePanel({ baseCode, countries, options, matrix }: Props) {
  const searchParams = useSearchParams()
  const router = useRouter()

  const initial = useMemo(() => {
    const fromUrl = searchParams?.get('passports')
    if (fromUrl) {
      const codes = fromUrl.split(',').filter((c) => countries[c])
      if (codes.length && codes[0] === baseCode) return codes.slice(0, MAX_PASSPORTS)
    }
    return [baseCode]
  }, [])

  const [selected, setSelected] = useState<string[]>(initial)

  useEffect(() => {
    router.replace(`/passport/${baseCode}/combine?passports=${selected.join(',')}`, { scroll: false })
  }, [selected, baseCode, router])

  const { totals, unlocks } = useMemo(() => {
    const homeSet = new Set(selected)
    const bestByDest: Record<string, string> = {}
    const unlockLists: Record<string, string[]> = {}

    selected.forEach((code) => {
      const routes = matrix[code] ?? {}
      const newDests: string[] = []
      Object.entries(routes).forEach(([dest, statusArr]) => {
        if (homeSet.has(dest) || UNSCORED_DESTINATION_CODES.has(dest)) return
        const status = statusArr[0] ?? 'vr'
        const prev = bestByDest[dest] ?? 'vr'
        const wasAccessible = !isBlocked(prev)
        if (EASE[status] > (EASE[prev] ?? 0)) {
          bestByDest[dest] = status
        }
        const nowAccessible = !isBlocked(bestByDest[dest] ?? 'vr')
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

  const mapRoutes = useMemo(() => {
    const homeSet = new Set(selected)
    const best: Record<string, Route> = {}
    selected.forEach((code) => {
      Object.entries(matrix[code] ?? {}).forEach(([dest, arr]) => {
        if (homeSet.has(dest) || UNSCORED_DESTINATION_CODES.has(dest)) return
        const status = (arr[0] ?? 'vr') as Route['status']
        const prev = best[dest]
        if (!prev || (EASE[status] ?? 0) > (EASE[prev.status] ?? 0)) {
          best[dest] = { passport: code, destination: dest, status, days: arr[1] ?? '' }
        }
      })
    })
    return Object.values(best)
  }, [selected, matrix])

  const availableOptions = options.filter((o) => !selected.includes(o.code))

  function addPassport(code: string) {
    if (!code || selected.includes(code) || selected.length >= MAX_PASSPORTS) return
    setSelected((s) => [...s, code])
  }

  function removePassport(code: string) {
    if (code === baseCode) return
    setSelected((s) => s.filter((c) => c !== code))
  }

  function share() {
    const url = `${window.location.origin}/passport/${baseCode}/combine?passports=${selected.join(',')}`
    navigator.clipboard.writeText(url).catch(() => {})
  }

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        {selected.length < MAX_PASSPORTS && (
          <PassportSelect
            options={availableOptions}
            value=""
            onChange={addPassport}
            placeholder={`Add a passport (${selected.length}/${MAX_PASSPORTS})…`}
            className="flex-1"
          />
        )}
        <Button onClick={share} variant="secondary" className="shrink-0">Share</Button>
      </div>

      <div className="flex items-center justify-between gap-2 py-3 border-y border-border overflow-x-auto scrollbar-hide">
        {STATUS_ORDER.map((key) => (
          <div key={key} className="flex flex-col items-center gap-0.5 shrink-0 px-2">
            <span className="text-xl font-bold" style={{ color: STATUS_COLORS[key] }}>
              {totals[key] ?? 0}
            </span>
            <span className="text-[11px] text-muted">{STATUS_LABELS[key]}</span>
          </div>
        ))}
      </div>

      <PassportWorldMap code={selected} routes={mapRoutes} countries={countries} mode="combined" />

      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-text">Harness the power of global mobility</h3>
        <p className="text-xs text-muted">
          New visa-free, on-arrival, eVisa, or ETA destinations each passport adds. Click a passport to remove it.
        </p>
        <div className="flex gap-px overflow-x-auto scrollbar-hide bg-border border border-border rounded-xl">
          {selected.map((code) => (
            <div key={code} className="flex-1 min-w-[200px] bg-bg flex flex-col">
              <button
                onClick={() => removePassport(code)}
                disabled={code === baseCode}
                className={`flex items-center gap-2 px-3 py-3 border-b border-border text-left ${
                  code === baseCode ? 'cursor-default' : 'hover:bg-surface cursor-pointer'
                }`}
              >
                <FlagImg code={code} size={16} />
                <span className="flex-1 min-w-0 text-sm text-text truncate">{countries[code] ?? code}</span>
                <span className="text-sm font-semibold text-accent shrink-0">+{unlocks[code]?.length ?? 0}</span>
              </button>
              <div className="flex-1 px-3 py-2 space-y-2 max-h-[700px] overflow-y-auto">
                {(unlocks[code] ?? []).map((dest) => (
                  <div key={dest} className="text-sm text-muted truncate">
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
