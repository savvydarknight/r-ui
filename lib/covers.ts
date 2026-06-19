type CoverSizes = Partial<Record<'144p' | '240p' | '480p' | '599p' | '768p' | '1024p' | '2048p' | '6k', string>>
const SIZE_ORDER: (keyof CoverSizes)[] = ['144p', '240p', '480p', '599p', '768p', '1024p', '2048p', '6k']

export function getCoverUrl(
  covers: Record<string, CoverSizes>,
  code: string,
  preferred: keyof CoverSizes = '240p'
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
