import { ImageResponse } from 'next/og'
import { fetchCountries, fetchRankings, fetchScores } from '@/lib/data'
import { colors } from '@/lib/theme'

//export const runtime = 'edge'
export const alt = 'Passport details'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

interface Props {
  params: Promise<{ code: string }>
}

export default async function PassportOGImage({ params }: Props) {
  const { code } = await params
  const [countries, rankings, scores] = await Promise.all([
    fetchCountries(),
    fetchRankings(),
    fetchScores(),
  ])

  const name = countries[code] ?? code
  const rankEntry = rankings.find((r) => r.passport === code)
  const rank = rankEntry?.rank ?? '—'
  const score = scores[code] ?? '—'
  const flagUrl = `https://flagcdn.com/w160/${code.toLowerCase()}.png`

  return new ImageResponse(
    (
      <div
        style={{
          background: colors.bg,
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'center',
          padding: '80px',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        {/* Top bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '48px' }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: colors.accent }} />
          <span style={{ color: colors.muted, fontSize: '18px', letterSpacing: '0.05em' }}>
            passport-index
          </span>
        </div>

        {/* Flag + name */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '32px', marginBottom: '40px' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={flagUrl}
            width={96}
            height={72}
            style={{ borderRadius: '6px', objectFit: 'cover' }}
            alt={code}
          />
          <span style={{ color: colors.text, fontSize: '72px', fontWeight: 700, lineHeight: 1 }}>
            {name}
          </span>
        </div>

        {/* Stats */}
        <div style={{ display: 'flex', gap: '48px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span style={{ color: colors.muted, fontSize: '16px' }}>Global rank</span>
            <span style={{ color: colors.accent, fontSize: '48px', fontWeight: 700 }}>#{rank}</span>
          </div>
          <div style={{ width: '1px', background: colors.border }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span style={{ color: colors.muted, fontSize: '16px' }}>Mobility score</span>
            <span style={{ color: colors.text, fontSize: '48px', fontWeight: 700 }}>{score}</span>
          </div>
        </div>
      </div>
    ),
    { ...size }
  )
}
