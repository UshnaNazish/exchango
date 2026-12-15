import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Avatar from '../common/Avatar'
import Button from '../common/Button'
import MatchScore from '../common/MatchScore'
import { SkillBadge } from '../common/SkillBadge'
import ExchangeRequestModal from '../exchanges/ExchangeRequestModal'

function TradeBox({ label, skills, tone }) {
  return (
    <div className={`rounded-2xl p-3 ${tone}`}>
      <p className="text-[11px] font-bold tracking-[0.14em] uppercase">{label}</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {skills.map((skill) => (
          <SkillBadge key={skill.id || skill.name} skill={skill} />
        ))}
      </div>
    </div>
  )
}

export default function MatchCard({ match, compact = false }) {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const student = match.student

  return (
    <article className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg">
      <div className="flex items-start gap-3">
        <Avatar name={student.fullName} src={student.avatarUrl} size={compact ? 'md' : 'lg'} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="truncate text-lg font-bold text-slate-900">{student.fullName}</h3>
              <p className="truncate text-sm text-slate-500">
                {student.university} · {student.department}
              </p>
            </div>
            <MatchScore value={match.percentage} />
          </div>
          {!compact ? <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">{student.bio}</p> : null}
        </div>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <TradeBox label="You teach" skills={match.youTeach} tone="bg-indigo-50 text-indigo-700" />
        <TradeBox label="You learn" skills={match.youLearn} tone="bg-violet-50 text-violet-700" />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => setOpen(true)}>
          Send request
        </Button>
        <Button size="sm" variant="secondary" onClick={() => navigate(`/profile/${student.id}`)}>
          View profile
        </Button>
      </div>
      <ExchangeRequestModal open={open} receiver={student} onClose={() => setOpen(false)} />
    </article>
  )
}
