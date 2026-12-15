import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GraduationCap } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { coverClass } from '../../utils/avatars'
import Avatar from '../common/Avatar'
import Button from '../common/Button'
import { SkillGroup } from '../common/SkillBadge'
import ExchangeRequestModal from '../exchanges/ExchangeRequestModal'

export default function StudentCard({ student }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const isSelf = user?.id === student.id

  function viewProfile() {
    navigate(isSelf ? '/profile' : `/profile/${student.id}`)
  }

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200/80 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className={`h-16 bg-gradient-to-r ${coverClass(student.id)}`} />
      <div className="flex flex-1 flex-col px-5 pb-5">
        <div className="-mt-8 flex items-end justify-between">
          <Avatar name={student.fullName} src={student.avatarUrl} size="lg" />
          {isSelf ? <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700">You</span> : null}
        </div>
        <h3 className="mt-3 text-lg font-bold text-slate-900">{student.fullName}</h3>
        <p className="mt-1 flex items-start gap-1.5 text-sm text-slate-500">
          <GraduationCap size={16} className="mt-0.5 shrink-0" />
          <span>
            {student.university}
            <span className="text-slate-300"> · </span>
            {student.department}
          </span>
        </p>
        <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">{student.bio || 'This student has not written a bio yet.'}</p>
        <div className="mt-4 space-y-3">
          <SkillGroup title="Offers to teach" skills={student.offeredSkills} />
          <SkillGroup title="Wants to learn" skills={student.desiredSkills} />
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Button variant="secondary" size="sm" onClick={viewProfile}>
            View profile
          </Button>
          <Button size="sm" disabled={isSelf} onClick={() => setOpen(true)}>
            {isSelf ? 'Your profile' : 'Send request'}
          </Button>
        </div>
      </div>
      {!isSelf ? <ExchangeRequestModal open={open} receiver={student} onClose={() => setOpen(false)} /> : null}
    </article>
  )
}
