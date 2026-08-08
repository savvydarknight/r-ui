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
  surface: '#1E2125',
  surface2: '#2B2F34',
  border: '#30363d',
  text: '#E5EAEE',
  muted: '#A2A9B2',
  accent: '#3D7CD4',
} as const

export const statusColors = {
  vf: '#3fb950',
  vo: '#39c5cf',
  ev: '#a371f7',
  et: '#d29922',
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
  vf: `text-[${statusColors.vf}] border-[${statusColors.vf}]/30`,
  vo: `text-[${statusColors.vo}] border-[${statusColors.vo}]/30`,
  ev: `text-[${statusColors.ev}] border-[${statusColors.ev}]/30`,
  et: `text-[${statusColors.et}] border-[${statusColors.et}]/30`,
  vr: `text-[${statusColors.vr}] border-[${statusColors.vr}]/30`,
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
