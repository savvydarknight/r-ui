import { NextRequest } from 'next/server'
import { fetchMatrix, fetchRouteMeta, fetchReferences } from '@/lib/data'

export async function GET(req: NextRequest) {
  const passport = req.nextUrl.searchParams.get('passport') ?? ''
  const dest = req.nextUrl.searchParams.get('dest') ?? ''

  if (!passport) {
    return Response.json({ error: 'passport is required' }, { status: 400 })
  }

  const matrix = await fetchMatrix()
  const passportRoutes = matrix[passport] ?? {}

  if (!dest) {
    const visaFreeDestinations = Object.entries(passportRoutes)
      .filter(([, v]) => v[0] === 'vf')
      .map(([code, v]) => ({ code, days: v[1] ?? '' }))
    return Response.json({ visaFreeDestinations })
  }

  const entry = passportRoutes[dest]
  const routeMeta = await fetchRouteMeta()
  const meta = routeMeta[`${passport}:${dest}`]

  const footnoteIds = (meta?.footnote_ids ?? '').split(';').filter(Boolean)
  let references: Record<string, string> = {}
  if (footnoteIds.length > 0) {
    const allRefs = await fetchReferences(passport)
    references = Object.fromEntries(
      footnoteIds.map((id) => [id, allRefs[id]]).filter(([, v]) => v)
    )
  }

  return Response.json({
    status: entry?.[0] ?? 'vr',
    days: entry?.[1] ?? '',
    notes: meta?.notes ?? '',
    sourceUrl: meta?.source_url ?? '',
    confidence: meta?.confidence ?? 'unverified',
    reciprocity: meta?.reciprocity ?? '',
    footnoteIds: meta?.footnote_ids ?? '',
    display: meta?.display ?? '',
    stayDisplay: meta?.stay_display ?? '',
    travelAdvisory: meta?.travel_advisory ?? '',
    references,
  })
}
