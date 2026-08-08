import { STATUS_LABELS, STATUS_BG } from '@/lib/utils'

interface StatusBadgeProps {
  status: string
  days?: string
  size?: 'sm' | 'md'
} 

export default function StatusBadge({ status, days, size = 'sm' }: StatusBadgeProps) {
  const label = STATUS_LABELS[status] ?? status
  const cls = STATUS_BG[status] ?? 'text-gray-400 border-gray-500/30'
  const px = size === 'md' ? 'px-3 py-1.5 text-sm' : 'px-2 py-0.5 text-xs'

  return (
    <span className={`inline-flex items-center rounded-full border font-medium ${px} ${cls}`}>
      {label}{days && days !== '0' ? <span className="opacity-80">· {days}d</span> : null}
    </span>
  )
    }
