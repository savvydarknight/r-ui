import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="max-w-[1100px] mx-auto px-6 py-32 flex flex-col items-center gap-6 text-center">
      <span className="font-mono text-5xl font-bold text-border">404</span>
      <p className="text-muted">This page does not exist.</p>
      <Link href="/" className="px-5 py-2.5 bg-surface border border-border rounded-xl text-sm text-text hover:border-accent/50 transition-colors">
        Back to home
      </Link>
    </div>
  )
}
