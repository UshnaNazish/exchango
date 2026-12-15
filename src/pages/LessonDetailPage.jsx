import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import LessonPlanCard from '../components/lessons/LessonPlanCard'
import LessonThread from '../components/lessons/LessonThread'
import ReviewComposer from '../components/reviews/ReviewComposer'
import EmptyState from '../components/common/EmptyState'
import Button from '../components/common/Button'
import Modal from '../components/common/Modal'
import Avatar from '../components/common/Avatar'
import { useApp } from '../context/AppContext'
import { useMe } from '../hooks/useMe'
import { usePageTitle } from '../hooks/usePageTitle'
import { exchangePerspective } from '../utils/exchangeRules'

export default function LessonDetailPage() {
  const { exchangeId } = useParams()
  const [confirm, setConfirm] = useState(false)
  const me = useMe()
  const { exchanges, lessons, messages, students, completeExchange, busy, markSeen } = useApp()
  const exchange = exchanges.find(
    (item) => item.id === exchangeId && (item.studentAId === me?.id || item.studentBId === me?.id),
  )
  usePageTitle(exchange ? 'Lesson' : 'Lesson not found')

  useEffect(() => {
    if (!exchange || !me) return
    const messagePatch = {}
    messages.forEach((message) => {
      if (message.exchangeId === exchange.id && message.senderId !== me.id) messagePatch[message.id] = true
    })
    const lessonPatch = {}
    lessons.forEach((lesson) => {
      if (lesson.exchangeId === exchange.id && lesson.updatedAt) lessonPatch[lesson.id] = lesson.updatedAt
    })
    markSeen({ messages: messagePatch, lessons: lessonPatch })
  }, [exchange, me, messages, lessons, markSeen])

  if (!me) return null
  if (!exchange) {
    return (
      <EmptyState
        title="This lesson is not yours"
        description="Open Lessons to see exchanges you are part of."
        actionLabel="Back to lessons"
        to="/lessons"
      />
    )
  }

  const view = exchangePerspective(exchange, me.id, students)
  const plans = lessons
    .filter((lesson) => lesson.exchangeId === exchange.id)
    .sort((a, b) => Number(b.teacherId === me.id) - Number(a.teacherId === me.id))
  const thread = messages.filter((message) => message.exchangeId === exchange.id)
  const locked = exchange.status !== 'active'
  const teacherName = (teacherId) => (teacherId === me.id ? 'You' : view.partner?.fullName || 'Your partner')

  return (
    <div>
      <Link to="/lessons" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600">
        <ArrowLeft size={16} />
        All lessons
      </Link>
      <div className="mb-6 flex flex-col gap-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Avatar name={view.partner?.fullName || 'Student'} src={view.partner?.avatarUrl} size="lg" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{view.partner?.fullName || 'Student'}</h1>
            <p className="mt-1 text-sm text-slate-500">
              {locked ? 'This swap is finished. The plan stays here for both of you.' : 'Set a public place or a call link, then message your partner.'}
            </p>
          </div>
        </div>
        {locked ? null : (
          <Button onClick={() => setConfirm(true)}>
            Mark complete
          </Button>
        )}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {plans.map((lesson) => (
          <LessonPlanCard
            key={`${lesson.id}:${lesson.updatedAt || 'new'}`}
            lesson={lesson}
            teacherName={teacherName(lesson.teacherId)}
            locked={locked}
          />
        ))}
      </div>
      <div className="mt-4">
        <LessonThread exchangeId={exchange.id} messages={thread} students={students} userId={me.id} locked={locked} />
      </div>
      {locked ? (
        <div className="mt-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
          <ReviewComposer exchange={exchange} userId={me.id} students={students} />
        </div>
      ) : null}
      <Modal
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Mark this exchange complete?"
        description="Both of you will see this swap as completed. The lesson plan and messages stay visible."
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setConfirm(false)}>
              Cancel
            </Button>
            <Button
              loading={busy}
              onClick={async () => {
                const ok = await completeExchange(exchange.id)
                if (ok) setConfirm(false)
              }}
            >
              Mark complete
            </Button>
          </div>
        }
      />
    </div>
  )
}
