import { fetchCountries } from '@/lib/data'
import type { MetadataRoute } from 'next'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const countries = await fetchCountries()
  const codes = Object.keys(countries)

  const passportPages = codes.map((code) => ({
    url: `https://passport-index.vercel.app/passport/${code}`,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }))

  const countryPages = codes.map((code) => ({
    url: `https://passport-index.vercel.app/country/${code}`,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }))

  return [
    { url: 'https://passport-index.vercel.app/', priority: 1.0 },
    { url: 'https://passport-index.vercel.app/rankings', priority: 0.9 },
    { url: 'https://passport-index.vercel.app/compare', priority: 0.8 },
    { url: 'https://passport-index.vercel.app/visa-checker', priority: 0.8 },
    ...passportPages,
    ...countryPages,
  ]
}
