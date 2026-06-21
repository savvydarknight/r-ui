# passport-index-ui

Public-facing read-only web app for exploring passport mobility data.
 
## Stack

- **Next.js 14** (App Router) — SSG, all pages pre-rendered at build time
- **TypeScript** — strict mode
- **Tailwind CSS** — utility-first styling
-  
## Data

All data fetched at build time from `cictehro/passport-index` via raw GitHub URLs. No database, no backend, no auth.

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy to Vercel

1. Push to GitHub
2. Import repo at [vercel.com/new](https://vercel.com/new)
3. Vercel auto-detects Next.js — click Deploy

### Auto-rebuild on data updates

In the data repo's GitHub Actions workflow, add a deploy hook call at the end:

```yaml
- name: Trigger UI rebuild
  run: curl -X POST "${{ secrets.VERCEL_DEPLOY_HOOK }}"
```

Add your Vercel deploy hook URL as `VERCEL_DEPLOY_HOOK` in the data repo's secrets.

## Routes

| Route | Description |
|-------|-------------|
| `/` | Home — passport search, quick checker, top 10 |
| `/rankings` | Full sortable/filterable rankings table |
| `/passport/[code]` | Passport detail — destinations, nearby ranks |
| `/country/[code]` | Country detail — which passports can enter |
| `/compare` | Side-by-side comparison with shareable URL |
| `/visa-checker` | Full-page visa requirement checker |

## Status codes

| Code | Meaning | Color |
|------|---------|-------|
| `vf` | Visa Free | `#3fb950` |
| `vo` | Visa on Arrival | `#d29922` |
| `ev` | eVisa | `#a371f7` |
| `et` | ETA | `#58a6ff` |
| `vr` | Visa Required | `#f85149` |
