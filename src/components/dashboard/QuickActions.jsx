import { BookOpen, Inbox, PenLine, Sparkles, Store } from 'lucide-react'
import { Link } from 'react-router-dom'

const ACTIONS = [
  { to: '/matches', label: 'Find matches', text: 'See reciprocal partners', icon: Sparkles },
  { to: '/marketplace', label: 'Browse marketplace', text: 'Search every student', icon: Store },
  { to: '/requests', label: 'Review requests', text: 'Accept or reject', icon: Inbox },
  { to: '/lessons', label: 'Open lessons', text: 'Place, time, and messages', icon: BookOpen },
  { to: '/profile', label: 'Update skills', text: 'Teach and learn lists', icon: PenLine },
]

export default function QuickActions() {
  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6">
      <h2 className="text-lg font-bold text-slate-900">Quick actions</h2>
      <div className="mt-4 grid gap-2">
        {ACTIONS.map((action) => {
          const Icon = action.icon
          return (
            <Link
              key={action.to}
              to={action.to}
              className="flex items-center gap-3 rounded-2xl px-3 py-3 transition hover:bg-indigo-50"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Icon size={18} />
              </span>
              <span>
                <span className="block text-sm font-semibold text-slate-900">{action.label}</span>
                <span className="block text-xs text-slate-500">{action.text}</span>
              </span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
