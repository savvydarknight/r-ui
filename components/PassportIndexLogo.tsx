import { colors } from '@/lib/theme'

interface Props {
  size?: number
  className?: string
}

export default function PassportIndexLogo({ size = 24, className = '' }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="2" width="18" height="20" rx="3" stroke={colors.accent} strokeWidth="1.6" />
      <circle cx="12" cy="9.2" r="3.3" stroke={colors.accent} strokeWidth="1.4" />
      <path d="M10.3 9.3L11.4 10.5L13.9 7.7" stroke={colors.accent} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="6.5" y1="15.2" x2="17.5" y2="15.2" stroke={colors.accent} strokeWidth="1.2" opacity="0.45" />
      <line x1="6.5" y1="18" x2="14" y2="18" stroke={colors.accent} strokeWidth="1.2" opacity="0.45" />
    </svg>
  )
}
