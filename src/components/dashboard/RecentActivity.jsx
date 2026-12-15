import { Award, BookOpen, Clock, Inbox, Sparkles, X } from 'lucide-react'
import { formatRelative } from '../../utils/format'

const ICONS = {
  join: Sparkles,
  skill: BookOpen,
  request: Inbox,
  accepted: Award,
  completed: Award,
  rejected: X,
}

export default function RecentActivity({ items }) {
  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6">
      <h2 className="text-lg font-bold text-slate-900">Recent activity</h2>
      <p className="mb-4 text-sm text-slate-500">Built from your profile, requests, and exchanges.</p>
      {items.length ? (
        <ul className="space-y-3">
          {items.map((item) => {
            const Icon = ICONS[item.type] || Clock
            return (
              <li key={item.id} className="flex gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Icon size={15} />
                </span>
                <span>
                  <span className="block text-sm leading-5 text-slate-700">{item.message}</span>
                  <span className="text-xs text-slate-400">{formatRelative(item.createdAt)}</span>
                </span>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="text-sm text-slate-500">Activity will appear as you update your profile and exchange skills.</p>
      )}
    </section>
  )
}
