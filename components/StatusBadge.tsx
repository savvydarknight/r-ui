import { STATUS_LABELS, STATUS_BG } from '@/lib/utils'

interface StatusBadgeProps {
  status: string
  days?: string
  size?: 'sm' | 'md'
}

export default function StatusBadge({ status, days, size = 'sm' }: StatusBadgeProps) {
  const label = STATUS_LABELS[status] ?? status
  const cls = STATUS_BG[status] ?? 'bg-gray-500/10 text-gray-400 border-gray-500/20'
  const px = size === 'md' ? 'px-3 py-1.5 text-sm' : 'px-2 py-0.5 text-xs'

  return (
    <span className={`inline-flex items-center gap-1.5 border rounded-full font-medium ${px} ${cls}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80 shrink-0" />
      {label}{days && days !== '0' ? <span className="opacity-70">· {days}d</span> : null}
    </span>
  )
}
