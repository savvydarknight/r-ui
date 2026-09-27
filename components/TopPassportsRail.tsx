'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import PassportCard from './PassportCard'

interface RailEntry {
  code: string
  name: string
  rank: number
  score: number
}

export default function TopPassportsRail({ entries }: { entries: RailEntry[] }) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const autoScrollDir = useRef(0)
  const paused = useRef(false)
  const clickAnim = useRef<number | null>(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)

  const updateEdges = useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    setAtStart(el.scrollLeft <= 4)
    setAtEnd(el.scrollLeft >= el.scrollWidth - el.clientWidth - 4)
  }, [])

  useEffect(() => {
    updateEdges()
    const el = scrollRef.current
    if (!el) return
    el.addEventListener('scroll', updateEdges)
    window.addEventListener('resize', updateEdges)
    return () => {
      el.removeEventListener('scroll', updateEdges)
      window.removeEventListener('resize', updateEdges)
    }
  }, [updateEdges])

  useEffect(() => {
    let frame: number
    const step = () => {
      const el = scrollRef.current
      if (el && autoScrollDir.current !== 0) {
        el.scrollLeft += autoScrollDir.current * 1.6
      }
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [])

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = scrollRef.current
    if (!el || paused.current) return
    const rect = el.getBoundingClientRect()
    const x = e.clientX - rect.left
    const zone = 220
    if (x < zone) {
      autoScrollDir.current = -1
    } else if (x > rect.width - zone) {
      autoScrollDir.current = 1
    } else {
      autoScrollDir.current = 0
    }
  }

  function handleMouseLeave() {
    autoScrollDir.current = 0
  }

  function pauseAutoScroll() {
    paused.current = true
    autoScrollDir.current = 0
  }

  function resumeAutoScroll() {
    paused.current = false
  }

  function nudge(dir: number) {
    const el = scrollRef.current
    if (!el) return
    if (clickAnim.current) cancelAnimationFrame(clickAnim.current)
    const start = el.scrollLeft
    const max = el.scrollWidth - el.clientWidth
    const distance = Math.max(el.clientWidth - 160, 320)
    const target = Math.max(0, Math.min(max, start + dir * distance))
    const duration = 420
    const startTime = performance.now()
    const ease = (t: number) => 1 - Math.pow(1 - t, 3)
    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration)
      el.scrollLeft = start + (target - start) * ease(t)
      if (t < 1) {
        clickAnim.current = requestAnimationFrame(step)
      } else {
        clickAnim.current = null
      }
    }
    clickAnim.current = requestAnimationFrame(step)
  }

  return (
    <div className="relative" onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave}>
      <div ref={scrollRef} className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
        {entries.map((entry) => (
          <PassportCard key={entry.code} code={entry.code} name={entry.name} rank={entry.rank} score={entry.score} />
        ))}
      </div>

      <button
        onClick={() => nudge(-1)}
        onMouseEnter={pauseAutoScroll}
        onMouseLeave={resumeAutoScroll}
        aria-label="Scroll left"
        className={`absolute left-0 top-0 bottom-0 w-20 flex items-center justify-start pl-2 bg-gradient-to-r from-bg to-transparent transition-opacity duration-500 ease-out ${
          atStart ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <span className="w-8 h-8 rounded-full flex items-center justify-center text-muted hover:text-text transition-colors duration-300">
          <ArrowIcon direction="left" />
        </span>
      </button>

      <button
        onClick={() => nudge(1)}
        onMouseEnter={pauseAutoScroll}
        onMouseLeave={resumeAutoScroll}
        aria-label="Scroll right"
        className={`absolute right-0 top-0 bottom-0 w-20 flex items-center justify-end pr-2 bg-gradient-to-l from-bg to-transparent transition-opacity duration-500 ease-out ${
          atEnd ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <span className="w-8 h-8 rounded-full flex items-center justify-center text-muted hover:text-text transition-colors duration-300">
          <ArrowIcon direction="right" />
        </span>
      </button>
    </div>
  )
}

function ArrowIcon({ direction }: { direction: 'left' | 'right' }) {
  const d = direction === 'left' ? 'M11 4L5 10L11 16' : 'M9 4L15 10L9 16'
  return (
    <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
      <path d={d} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
