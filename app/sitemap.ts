import { fetchCountries } from '@/lib/data' 
import type { MetadataRoute } from 'next'

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://passport-index.vercel.app'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const countries = await fetchCountries()
  const codes = Object.keys(countries)

  const passportPages = codes.map((code) => ({
    url: `${BASE_URL}/passport/${code}`,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }))

  const countryPages = codes.map((code) => ({
    url: `${BASE_URL}/country/${code}`,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }))

  return [
    { url: `${BASE_URL}/`, priority: 1.0 },
    { url: `${BASE_URL}/rankings`, priority: 0.9 },
    { url: `${BASE_URL}/compare`, priority: 0.8 },
    { url: `${BASE_URL}/visa-checker`, priority: 0.8 },
    ...passportPages,
    ...countryPages,
  ]
}
