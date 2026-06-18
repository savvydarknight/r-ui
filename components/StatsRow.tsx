'use client'

import { useEffect, useRef, useState } from 'react'

interface Stat {
  value: number
  label: string
  suffix?: string
}

const STATS: Stat[] = [
  { value: 199, label: 'Passports' },
  { value: 227, label: 'Destinations' },
  { value: 44974, label: 'Routes' },
  { value: 3, label: 'Yearly updates', suffix: '×' },
]

function useCountUp(target: number, active: boolean, duration = 1200) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!active) return
    const start = performance.now()
    const raf = (now: number) => {
      const progress = Math.min((now - start) / duration, 1)
      const ease = 1 - Math.pow(1 - progress, 3)
      setCount(Math.round(target * ease))
      if (progress < 1) requestAnimationFrame(raf)
    }
    requestAnimationFrame(raf)
  }, [active, target, duration])
  return count
}

function StatItem({ value, label, suffix, active }: Stat & { active: boolean }) {
  const count = useCountUp(value, active)
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-3xl font-bold text-[#e6edf3] tabular-nums">
        {suffix === '×' ? `${count}×` : count.toLocaleString()}
      </span>
      <span className="text-sm text-[#7d8590]">{label}</span>
    </div>
  )
}

export default function StatsRow() {
  const ref = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(false)

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setActive(true); obs.disconnect() } },
      { threshold: 0.3 }
    )
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className="grid grid-cols-2 md:grid-cols-4 gap-8 py-10 px-6 bg-[#161b22] border border-[#30363d] rounded-2xl"
    >
      {STATS.map((s) => (
        <StatItem key={s.label} {...s} active={active} />
      ))}
    </div>
  )
}
