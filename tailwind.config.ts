import type { Config } from 'tailwindcss'
import { colors, statusColors } from './lib/theme'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SF Mono', 'Consolas', 'monospace'],
      },
      colors: {
        ...colors,
        status: statusColors,
      },
      maxWidth: {
        content: '1300px',
      },
    },
  },
  plugins: [],
}

export default config
