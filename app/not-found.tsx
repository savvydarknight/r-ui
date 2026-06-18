import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="max-w-[1100px] mx-auto px-6 py-32 flex flex-col items-center gap-6 text-center">
      <span className="font-mono text-5xl font-bold text-[#30363d]">404</span>
      <p className="text-[#7d8590]">This page does not exist.</p>
      <Link href="/" className="px-5 py-2.5 bg-[#161b22] border border-[#30363d] rounded-xl text-sm text-[#e6edf3] hover:border-[#2f81f7]/50 transition-colors">
        Back to home
      </Link>
    </div>
  )
}
