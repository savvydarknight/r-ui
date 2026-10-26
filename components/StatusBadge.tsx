import { STATUS_LABELS, STATUS_BG } from '@/lib/utils'

export const LONG_BADGE_THRESHOLD = 28

interface StatusBadgeProps {
  status: string
  days?: string
  size?: 'sm' | 'md'
  label?: string
  stayDisplay?: string
}

export default function StatusBadge({ status, days, size = 'sm', label, stayDisplay }: StatusBadgeProps) {
  const text = label || STATUS_LABELS[status] || status
  const cls = STATUS_BG[status] ?? 'text-gray-400'
  const long = text.length > LONG_BADGE_THRESHOLD
  const textSize = size === 'md' ? 'text-sm' : 'text-xs'
  const px = long ? textSize : size === 'md' ? 'px-3 py-1.5 text-sm' : 'px-2 py-0.5 text-xs'
  const display = long ? 'inline-block leading-snug' : 'inline-flex items-center rounded-full'
  const stayText = stayDisplay || (days && days !== '0' ? `${days}d` : null)

  return (
    <span className={`font-medium ${display} ${px} ${cls}`}>
      {text}{stayText ? <span className="opacity-80">· {stayText}</span> : null}
    </span>
  )
}
