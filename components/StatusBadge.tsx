import { STATUS_LABELS, STATUS_BG } from '@/lib/utils'

interface StatusBadgeProps {
  status: string
  days?: string
  size?: 'sm' | 'md'
  label?: string
}

export default function StatusBadge({ status, days, size = 'sm', label }: StatusBadgeProps) {
  const text = label || STATUS_LABELS[status] || status
  const cls = STATUS_BG[status] ?? 'text-gray-400'
  const px = size === 'md' ? 'px-3 py-1.5 text-sm' : 'px-2 py-0.5 text-xs'

  return (
    <span className={`inline-flex items-center rounded-full font-medium ${px} ${cls}`}>
      {text}{days && days !== '0' ? <span className="opacity-80">· {days}d</span> : null}
    </span>
  )
}
