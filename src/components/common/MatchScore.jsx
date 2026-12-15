import { useId } from 'react'

export default function MatchScore({ value }) {
  const rawId = useId().replace(/:/g, '')
  const radius = 18
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (Math.max(0, Math.min(100, value)) / 100) * circumference

  return (
    <div className="relative h-14 w-14 shrink-0" title={`${value}% match`}>
      <svg viewBox="0 0 48 48" className="h-14 w-14 -rotate-90">
        <circle cx="24" cy="24" r={radius} stroke="#e2e8f0" strokeWidth="4" fill="none" />
        <circle
          cx="24"
          cy="24"
          r={radius}
          stroke={`url(#${rawId})`}
          strokeWidth="4"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
        <defs>
          <linearGradient id={rawId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4f46e5" />
            <stop offset="100%" stopColor="#7c3aed" />
          </linearGradient>
        </defs>
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[11px] font-bold text-slate-800">{value}%</span>
    </div>
  )
}
