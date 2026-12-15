import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { requestPerspective } from '../../utils/exchangeRules'
import { formatRelative } from '../../utils/format'
import Avatar from '../common/Avatar'
import Button from '../common/Button'
import { SkillBadge } from '../common/SkillBadge'
import StatusBadge from '../common/StatusBadge'

export default function RequestCard({ request, userId, students, onAccept, onReject }) {
  const navigate = useNavigate()
  const [pending, setPending] = useState('')
  const view = requestPerspective(request, userId, students)
  const partner = view.partner

  async function act(status) {
    setPending(status)
    if (status === 'accepted') await onAccept(request.id)
    else await onReject(request.id)
    setPending('')
  }

  return (
    <article className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
      <div className="flex items-start justify-between gap-3">
        <button type="button" className="flex min-w-0 items-center gap-3 text-left" onClick={() => partner && navigate(`/profile/${partner.id}`)}>
          <Avatar name={partner?.fullName || 'Student'} src={partner?.avatarUrl} />
          <span className="min-w-0">
            <span className="block truncate font-bold text-slate-900">{partner?.fullName || 'Student'}</span>
            <span className="block text-xs text-slate-500">
              {view.outgoing ? 'Sent' : 'Received'} · {formatRelative(request.createdAt)}
            </span>
          </span>
        </button>
        <StatusBadge status={request.status} />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-indigo-50 p-3">
          <p className="text-[11px] font-bold tracking-[0.14em] text-indigo-700 uppercase">You teach</p>
          <div className="mt-2">
            <SkillBadge skill={view.teach} />
          </div>
        </div>
        <div className="rounded-2xl bg-violet-50 p-3">
          <p className="text-[11px] font-bold tracking-[0.14em] text-violet-700 uppercase">You learn</p>
          <div className="mt-2">
            <SkillBadge skill={view.learn} />
          </div>
        </div>
      </div>
      {!view.outgoing && request.status === 'pending' ? (
        <div className="mt-4 flex gap-2">
          <Button size="sm" variant="success" loading={pending === 'accepted'} onClick={() => act('accepted')}>
            Accept
          </Button>
          <Button size="sm" variant="danger" loading={pending === 'rejected'} onClick={() => act('rejected')}>
            Reject
          </Button>
        </div>
      ) : null}
      {view.outgoing && request.status === 'pending' ? <p className="mt-4 text-sm text-slate-500">Waiting for a response.</p> : null}
    </article>
  )
}
