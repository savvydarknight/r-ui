type CoverSizes = Partial<Record<'thumb' | 'small' | 'medium' | 'large' | 'xlarge' | 'xxlarge' | 'xxxlarge' | 'full', string>>
const SIZE_ORDER: (keyof CoverSizes)[] = ['thumb', 'small', 'medium', 'large', 'xlarge', 'xxlarge', 'xxxlarge', 'full']

export function getCoverUrl(
  covers: Record<string, CoverSizes>,
  code: string,
  preferred: keyof CoverSizes = 'small'
): string | null {
  const entry = covers[code.toUpperCase()]
  if (!entry) return null
  if (entry[preferred]) return entry[preferred]!
  const idx = SIZE_ORDER.indexOf(preferred)
  for (let d = 1; d < SIZE_ORDER.length; d++) {
    if (entry[SIZE_ORDER[idx + d]]) return entry[SIZE_ORDER[idx + d]]!
    if (entry[SIZE_ORDER[idx - d]]) return entry[SIZE_ORDER[idx - d]]!
  }
  return null
}
