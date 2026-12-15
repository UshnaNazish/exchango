import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { exchangePerspective } from '../../utils/exchangeRules'
import { formatDate } from '../../utils/format'
import Avatar from '../common/Avatar'
import Button from '../common/Button'
import Modal from '../common/Modal'
import { SkillBadge } from '../common/SkillBadge'
import StatusBadge from '../common/StatusBadge'
import ReviewComposer from '../reviews/ReviewComposer'

export default function ExchangeCard({ exchange, userId, students, onComplete }) {
  const navigate = useNavigate()
  const [confirm, setConfirm] = useState(false)
  const [pending, setPending] = useState(false)
  const view = exchangePerspective(exchange, userId, students)
  const partner = view.partner

  async function complete() {
    setPending(true)
    const ok = await onComplete(exchange.id)
    setPending(false)
    if (ok) setConfirm(false)
  }

  return (
    <article className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
      <div className="flex items-start justify-between gap-3">
        <button type="button" className="flex min-w-0 items-center gap-3 text-left" onClick={() => partner && navigate(`/profile/${partner.id}`)}>
          <Avatar name={partner?.fullName || 'Student'} src={partner?.avatarUrl} />
          <span className="min-w-0">
            <span className="block truncate font-bold text-slate-900">{partner?.fullName || 'Student'}</span>
            <span className="block text-xs text-slate-500">
              {exchange.status === 'completed' ? `Completed ${formatDate(exchange.completedAt)}` : `Started ${formatDate(exchange.createdAt)}`}
            </span>
          </span>
        </button>
        <StatusBadge status={exchange.status} />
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
      <div className="mt-4 flex flex-wrap gap-2">
        <Button to={`/lessons/${exchange.id}`} size="sm" variant={exchange.status === 'active' ? 'primary' : 'secondary'}>
          {exchange.status === 'active' ? 'Open lesson' : 'View lesson'}
        </Button>
        {exchange.status === 'active' ? (
          <Button size="sm" variant="secondary" onClick={() => setConfirm(true)}>
            Mark complete
          </Button>
        ) : null}
      </div>
      <ReviewComposer exchange={exchange} userId={userId} students={students} />
      <Modal
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Mark this exchange complete?"
        description="Both of you will see this swap as completed. You can start a new request later if you want to trade again."
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setConfirm(false)}>
              Cancel
            </Button>
            <Button loading={pending} onClick={complete}>
              Mark complete
            </Button>
          </div>
        }
      />
    </article>
  )
}
