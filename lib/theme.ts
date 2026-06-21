/**
 * THEME — single source of truth for all color values in the app.
 *
 * Consumed by:
 *  - tailwind.config.ts (theme.extend.colors) — powers all `bg-*`, `text-*`,
 *    `border-*` utility classes app-wide.
 *  - app/globals.css `:root` vars — kept in sync with these values manually
 *    since CSS files can't import TS (see note at bottom of this file).
 *  - lib/utils.ts STATUS_* maps — re-exported from here.
 *  - Any component needing a raw hex value for inline style={} (svg fills,
 *    canvas, dynamic interpolated colors, etc.) where a Tailwind class isn't
 *    possible.
 *
 * To change the app's palette, edit values here only.
 */

export const colors = {
  bg: '#0d1117',
  surface: '##2C323A',
  surface2: '#32363A',
  border: '#30363d',
  text: '#E5EAEE',
  muted: '#A2A9B2',
  accent: '#3D7CD4',
} as const

export const statusColors = {
  vf: '#3fb950',
  vo: '#d29922',
  ev: '#a371f7',
  et: '#58a6ff',
  vr: '#f85149',
} as const

export const statusLabels = {
  vf: 'Visa Free',
  vo: 'VOA',
  ev: 'eVisa',
  et: 'ETA',
  vr: 'Visa Required',
} as const

export const statusBg = {
  vf: `bg-[${statusColors.vf}]/10 text-[${statusColors.vf}] border-[${statusColors.vf}]/20`,
  vo: `bg-[${statusColors.vo}]/10 text-[${statusColors.vo}] border-[${statusColors.vo}]/20`,
  ev: `bg-[${statusColors.ev}]/10 text-[${statusColors.ev}] border-[${statusColors.ev}]/20`,
  et: `bg-[${statusColors.et}]/10 text-[${statusColors.et}] border-[${statusColors.et}]/20`,
  vr: `bg-[${statusColors.vr}]/10 text-[${statusColors.vr}] border-[${statusColors.vr}]/20`,
} as const

export type ColorKey = keyof typeof colors
export type StatusKey = keyof typeof statusColors

/**
 * NOTE on app/globals.css:
 * The :root CSS vars in globals.css are a static mirror of `colors` above.
 * CSS cannot import .ts values at build time without a preprocessing step,
 * so if you change a value here, also update the matching var in
 * app/globals.css. Both are commented to point at each other.
 */
