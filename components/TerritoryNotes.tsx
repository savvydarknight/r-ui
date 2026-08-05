import type { TerritoryNote } from '@/lib/types'
import ConditionText from './ConditionText'

interface Props {
  entries: TerritoryNote[]
  references?: Record<string, string>
}

export default function TerritoryNotes({ entries, references }: Props) {
  if (entries.length === 0) return null

  const byRegion = new Map<string, TerritoryNote[]>()
  for (const e of entries) {
    const key = e.region || 'Other'
    if (!byRegion.has(key)) byRegion.set(key, [])
    byRegion.get(key)!.push(e)
  }

  return (
    <section className="space-y-4 pt-8 border-t border-border">
      <div>
        <h2 className="text-lg font-semibold text-text">Dependent, disputed, or restricted territories</h2>
        <p className="text-xs text-muted mt-1">
          Not independent countries — shown for reference only, excluded from scores and rankings.
        </p>
      </div>
      {Array.from(byRegion.entries()).map(([region, items]) => (
        <div key={region} className="space-y-2">
          <h3 className="text-xs font-medium text-muted uppercase tracking-wide">{region}</h3>
          <div className="divide-y divide-border border border-border rounded-xl overflow-hidden">
            {items.map((item, i) => (
              <div key={i} className="p-3">
                <p className="text-sm font-medium text-text">{item.name}</p>
                <ConditionText notes={item.description} sourceUrl={item.source_url} footnoteIds={item.footnote_ids} references={references} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </section>
  )
}
