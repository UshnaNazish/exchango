import { useState } from 'react'
import { MapPin, Video } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { formatDateTime, toDateTimeLocal } from '../../utils/format'
import Button from '../common/Button'
import { Input } from '../common/Form'
import { SkillBadge } from '../common/SkillBadge'

export default function LessonPlanCard({ lesson, teacherName, locked }) {
  const { saveLessonPlan, busy } = useApp()
  const [mode, setMode] = useState(lesson.mode || 'in_person')
  const [place, setPlace] = useState(lesson.place || '')
  const [link, setLink] = useState(lesson.link || '')
  const [scheduledAt, setScheduledAt] = useState(toDateTimeLocal(lesson.scheduledAt))

  async function onSubmit(event) {
    event.preventDefault()
    await saveLessonPlan({
      exchangeId: lesson.exchangeId,
      teacherId: lesson.teacherId,
      mode,
      place,
      link,
      scheduledAt,
    })
  }

  const savedLine = lesson.scheduledAt
    ? `${lesson.mode === 'online' ? 'Online' : 'In person'} · ${formatDateTime(lesson.scheduledAt)}`
    : 'No time saved yet'

  return (
    <form className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80" onSubmit={onSubmit}>
      <p className="text-sm font-semibold text-slate-500">{teacherName === 'You' ? 'You teach' : `${teacherName} teaches`}</p>
      <div className="mt-2">
        <SkillBadge skill={lesson.skill} />
      </div>
      <p className="mt-3 text-sm text-slate-500">{savedLine}</p>
      {lesson.mode === 'online' && lesson.link ? (
        <a href={lesson.link} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600">
          <Video size={16} />
          Open call link
        </a>
      ) : null}
      {lesson.mode === 'in_person' && lesson.place ? (
        <p className="mt-2 inline-flex items-start gap-1.5 text-sm font-medium text-slate-700">
          <MapPin size={16} className="mt-0.5 shrink-0 text-indigo-600" />
          {lesson.place}
        </p>
      ) : null}

      {locked ? null : (
        <div className="mt-4 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setMode('in_person')}
              className={`rounded-xl px-3 py-2 text-sm font-semibold ${mode === 'in_person' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'}`}
            >
              In person
            </button>
            <button
              type="button"
              onClick={() => setMode('online')}
              className={`rounded-xl px-3 py-2 text-sm font-semibold ${mode === 'online' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'}`}
            >
              Online
            </button>
          </div>
          {mode === 'in_person' ? (
            <Input label="Public meeting place" value={place} onChange={(event) => setPlace(event.target.value)} placeholder="University library, second floor" />
          ) : (
            <Input label="Call link" type="url" value={link} onChange={(event) => setLink(event.target.value)} placeholder="https://" />
          )}
          <Input label="Date and time" type="datetime-local" value={scheduledAt} onChange={(event) => setScheduledAt(event.target.value)} />
          <Button type="submit" size="sm" loading={busy}>
            Save plan
          </Button>
        </div>
      )}
    </form>
  )
}
