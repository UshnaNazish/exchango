import { ArrowLeftRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '../../utils/format'

export default function Logo({ className = '', wordClassName = '', light = false }) {
  return (
    <Link to="/" className={cn('flex items-center gap-2.5', className)}>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-500/25">
        <ArrowLeftRight size={18} />
      </span>
      <span className={cn('text-lg font-extrabold tracking-tight', light ? 'text-white' : 'text-slate-900', wordClassName)}>
        Exchan
        <span className={light ? 'text-indigo-100' : 'bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent'}>
          go
        </span>
      </span>
    </Link>
  )
}
