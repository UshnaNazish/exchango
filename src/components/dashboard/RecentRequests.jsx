import { Inbox } from 'lucide-react'
import { requestPerspective } from '../../utils/exchangeRules'
import { formatRelative } from '../../utils/format'
import Button from '../common/Button'
import EmptyState from '../common/EmptyState'
import StatusBadge from '../common/StatusBadge'

export default function RecentRequests({ requests, userId, students }) {
  const mine = requests
    .filter((request) => request.senderId === userId || request.receiverId === userId)
    .slice(0, 4)

  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Recent exchange requests</h2>
          <p className="text-sm text-slate-500">Sent and received, newest first.</p>
        </div>
        <Button to="/requests" variant="ghost" size="sm">
          Open inbox
        </Button>
      </div>
      {mine.length ? (
        <ul className="divide-y divide-slate-100">
          {mine.map((request) => {
            const view = requestPerspective(request, userId, students)
            return (
              <li key={request.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold text-slate-900">{view.partner?.fullName || 'Student'}</p>
                  <p className="text-sm text-slate-500">
                    Teach {view.teach?.name} · Learn {view.learn?.name}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-400">{formatRelative(request.createdAt)}</span>
                  <StatusBadge status={request.status} />
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <EmptyState
          compact
          icon={Inbox}
          title="No requests yet"
          description="Send a swap from Find Matches or the marketplace. It will show up here for both students."
          actionLabel="Find matches"
          to="/matches"
        />
      )}
    </section>
  )
}
