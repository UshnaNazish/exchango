import { useEffect } from 'react'
import { ArrowLeftRight, Check, Clock } from 'lucide-react'
import ExchangeCard from '../components/exchanges/ExchangeCard'
import RequestCard from '../components/exchanges/RequestCard'
import EmptyState from '../components/common/EmptyState'
import PageHeader from '../components/common/PageHeader'
import { useApp } from '../context/AppContext'
import { useMe } from '../hooks/useMe'
import { usePageTitle } from '../hooks/usePageTitle'

function Section({ id, icon: Icon, title, description, children, emptyTitle, emptyDescription }) {
  const hasItems = Array.isArray(children) ? children.length > 0 : Boolean(children)
  return (
    <section id={id} className="scroll-mt-24">
      <div className="mb-3 flex items-start gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <Icon size={18} />
        </span>
        <div>
          <h2 className="text-xl font-bold text-slate-900">{title}</h2>
          <p className="text-sm text-slate-500">{description}</p>
        </div>
      </div>
      {hasItems ? <div className="grid gap-4 lg:grid-cols-2">{children}</div> : <EmptyState compact icon={Icon} title={emptyTitle} description={emptyDescription} />}
    </section>
  )
}

export default function ExchangesPage() {
  usePageTitle('My Exchanges')
  const me = useMe()
  const { requests, exchanges, students, respondToRequest, completeExchange, markSeen } = useApp()
  const pending = requests.filter(
    (request) => (request.senderId === me?.id || request.receiverId === me?.id) && request.status === 'pending',
  )
  const accepted = exchanges.filter(
    (exchange) => (exchange.studentAId === me?.id || exchange.studentBId === me?.id) && exchange.status === 'active',
  )
  const completed = exchanges.filter(
    (exchange) => (exchange.studentAId === me?.id || exchange.studentBId === me?.id) && exchange.status === 'completed',
  )

  useEffect(() => {
    if (!me) return
    const patch = {}
    exchanges.forEach((exchange) => {
      if (exchange.studentAId === me.id || exchange.studentBId === me.id) patch[exchange.id] = exchange.status
    })
    markSeen({ exchanges: patch })
  }, [me, exchanges, markSeen])

  if (!me) return null

  return (
    <div>
      <PageHeader
        eyebrow="Your trades"
        title="My Exchanges"
        description="Pending requests, accepted swaps, and completed exchanges stay in sync for both students."
        actions={
          <>
            <a href="#pending" className="rounded-xl bg-white px-3 py-2 text-sm font-semibold text-slate-700 ring-1 ring-slate-200">
              Pending ({pending.length})
            </a>
            <a href="#accepted" className="rounded-xl bg-white px-3 py-2 text-sm font-semibold text-slate-700 ring-1 ring-slate-200">
              Accepted ({accepted.length})
            </a>
            <a href="#completed" className="rounded-xl bg-white px-3 py-2 text-sm font-semibold text-slate-700 ring-1 ring-slate-200">
              Completed ({completed.length})
            </a>
          </>
        }
      />
      <div className="space-y-8">
        <Section
          id="pending"
          icon={Clock}
          title="Pending"
          description="Requests that are still waiting for a response."
          emptyTitle="No pending exchanges"
          emptyDescription="New requests stay here until they are accepted or rejected."
        >
          {pending.map((request) => (
            <RequestCard
              key={request.id}
              request={request}
              userId={me.id}
              students={students}
              onAccept={(id) => respondToRequest(id, 'accepted')}
              onReject={(id) => respondToRequest(id, 'rejected')}
            />
          ))}
        </Section>
        <Section
          id="accepted"
          icon={ArrowLeftRight}
          title="Accepted"
          description="Open the lesson to choose a place or a call link, then mark the swap complete when you are done."
          emptyTitle="No accepted exchanges"
          emptyDescription="Accept a request and it will move here for both students."
        >
          {accepted.map((exchange) => (
            <ExchangeCard key={exchange.id} exchange={exchange} userId={me.id} students={students} onComplete={completeExchange} />
          ))}
        </Section>
        <Section
          id="completed"
          icon={Check}
          title="Completed"
          description="Finished exchanges stay here. Leave one line and it shows on your partner’s profile."
          emptyTitle="No completed exchanges"
          emptyDescription="Mark an accepted exchange complete when you have both taught and learned."
        >
          {completed.map((exchange) => (
            <ExchangeCard key={exchange.id} exchange={exchange} userId={me.id} students={students} onComplete={completeExchange} />
          ))}
        </Section>
      </div>
    </div>
  )
}
