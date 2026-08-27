type CoverEntry = { icon?: string; hero?: string }

export function getCoverPath(
  manifest: Record<string, CoverEntry>,
  code: string,
  variant: 'icon' | 'hero'
): string | null {
  const entry = manifest[code.toUpperCase()]
  if (!entry) return null
  return entry[variant] ?? entry.icon ?? entry.hero ?? null
}
