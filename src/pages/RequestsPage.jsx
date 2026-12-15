import { useEffect, useState } from 'react'
import { Inbox } from 'lucide-react'
import RequestCard from '../components/exchanges/RequestCard'
import EmptyState from '../components/common/EmptyState'
import PageHeader from '../components/common/PageHeader'
import Tabs from '../components/common/Tabs'
import { useApp } from '../context/AppContext'
import { useMe } from '../hooks/useMe'
import { usePageTitle } from '../hooks/usePageTitle'
import { cn } from '../utils/format'

const STATUS_FILTERS = ['all', 'pending', 'accepted', 'rejected']

export default function RequestsPage() {
  usePageTitle('Exchange Requests')
  const me = useMe()
  const { requests, students, respondToRequest, markSeen } = useApp()
  const [tab, setTab] = useState('received')
  const [status, setStatus] = useState('all')

  const received = requests.filter((request) => request.receiverId === me?.id)
  const sent = requests.filter((request) => request.senderId === me?.id)
  const source = tab === 'received' ? received : sent
  const visible = source.filter((request) => status === 'all' || request.status === status)

  useEffect(() => {
    if (!me) return
    const patch = {}
    requests.forEach((request) => {
      if (request.senderId === me.id || request.receiverId === me.id) patch[request.id] = request.status
    })
    markSeen({ requests: patch })
  }, [me, requests, markSeen])

  return (
    <div>
      <PageHeader
        eyebrow="Inbox"
        title="Exchange Requests"
        description="Accept or reject requests sent to you. Sent requests stay visible so you can follow their status."
      />
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { value: 'received', label: 'Received Requests', count: received.length },
            { value: 'sent', label: 'Sent Requests', count: sent.length },
          ]}
        />
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setStatus(item)}
              className={cn(
                'rounded-full px-3 py-1.5 text-xs font-semibold capitalize',
                status === item ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200',
              )}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      {visible.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {visible.map((request) => (
            <RequestCard
              key={request.id}
              request={request}
              userId={me.id}
              students={students}
              onAccept={(id) => respondToRequest(id, 'accepted')}
              onReject={(id) => respondToRequest(id, 'rejected')}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Inbox}
          title={tab === 'received' ? 'No received requests' : 'No sent requests'}
          description={
            tab === 'received'
              ? 'When another student asks to trade skills with you, the request will land here with Accept and Reject.'
              : 'Send a request from a match or a marketplace profile. Duplicate active trades are blocked.'
          }
          actionLabel="Find matches"
          to="/matches"
        />
      )}
    </div>
  )
}
