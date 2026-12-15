import { BookOpen } from 'lucide-react'
import EmptyState from '../components/common/EmptyState'
import PageHeader from '../components/common/PageHeader'
import Button from '../components/common/Button'
import CountBadge from '../components/common/CountBadge'
import Avatar from '../components/common/Avatar'
import { SkillBadge } from '../components/common/SkillBadge'
import { useApp } from '../context/AppContext'
import { useMe } from '../hooks/useMe'
import { usePageTitle } from '../hooks/usePageTitle'
import { useNotifications } from '../hooks/useNotifications'
import { countForExchange } from '../utils/notifications'
import { exchangePerspective } from '../utils/exchangeRules'

function LessonRow({ exchange, me, students, unread }) {
  const view = exchangePerspective(exchange, me.id, students)
  return (
    <article className="flex flex-col gap-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-3">
        <Avatar name={view.partner?.fullName || 'Student'} src={view.partner?.avatarUrl} />
        <div className="min-w-0">
          <span className="flex items-center gap-2">
            <h2 className="truncate font-bold text-slate-900">{view.partner?.fullName || 'Student'}</h2>
            <CountBadge count={unread} />
          </span>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <SkillBadge skill={view.teach} />
            <SkillBadge skill={view.learn} />
          </div>
        </div>
      </div>
      <Button to={`/lessons/${exchange.id}`} size="sm" className="shrink-0">
        {exchange.status === 'active' ? 'Open lesson' : 'View lesson'}
      </Button>
    </article>
  )
}

export default function LessonsPage() {
  usePageTitle('Lessons')
  const me = useMe()
  const { exchanges, students } = useApp()
  const notifications = useNotifications()
  const mine = exchanges.filter((exchange) => exchange.studentAId === me?.id || exchange.studentBId === me?.id)
  const active = mine.filter((exchange) => exchange.status === 'active')
  const completed = mine.filter((exchange) => exchange.status === 'completed')

  if (!me) return null

  return (
    <div>
      <PageHeader
        eyebrow="After you accept"
        title="Lessons"
        description="Plan where and when you will teach each other. The place, the call link, and the messages stay private to the two of you."
      />
      {mine.length ? (
        <div className="space-y-8">
          <section>
            <h2 className="mb-3 text-lg font-bold text-slate-900">Ready to plan</h2>
            {active.length ? (
              <div className="space-y-3">
                {active.map((exchange) => (
                  <LessonRow key={exchange.id} exchange={exchange} me={me} students={students} unread={countForExchange(notifications, exchange.id)} />
                ))}
              </div>
            ) : (
              <EmptyState compact icon={BookOpen} title="No active lessons" description="Accept a request and the lesson page opens for both students." />
            )}
          </section>
          {completed.length ? (
            <section>
              <h2 className="mb-3 text-lg font-bold text-slate-900">Finished</h2>
              <div className="space-y-3">
                {completed.map((exchange) => (
                  <LessonRow key={exchange.id} exchange={exchange} me={me} students={students} unread={countForExchange(notifications, exchange.id)} />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      ) : (
        <EmptyState
          icon={BookOpen}
          title="No lessons yet"
          description="A lesson page appears after one of you accepts an exchange request. Until then, find a match and send a request."
          actionLabel="Find matches"
          to="/matches"
        />
      )}
    </div>
  )
}
