import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import { formatRelative } from '../../utils/format'
import Button from '../common/Button'

export default function LessonThread({ exchangeId, messages, students, userId, locked }) {
  const { sendLessonMessage, busy } = useApp()
  const [body, setBody] = useState('')

  async function onSubmit(event) {
    event.preventDefault()
    const ok = await sendLessonMessage({ exchangeId, body })
    if (ok) setBody('')
  }

  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
      <h2 className="text-lg font-bold text-slate-900">Messages</h2>
      <p className="mt-1 text-sm text-slate-500">Only the two of you can read this. Use it to confirm the place, the link, or a change of time.</p>
      <div className="mt-4 max-h-80 space-y-3 overflow-y-auto">
        {messages.length ? (
          messages.map((message) => {
            const mine = message.senderId === userId
            const sender = students.find((student) => student.id === message.senderId)
            return (
              <div key={message.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl px-3 py-2 ${mine ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-800'}`}>
                  <p className={`text-xs font-semibold ${mine ? 'text-indigo-100' : 'text-slate-500'}`}>{mine ? 'You' : sender?.fullName || 'Student'}</p>
                  <p className="mt-0.5 text-sm leading-6">{message.body}</p>
                  <p className={`mt-1 text-[11px] ${mine ? 'text-indigo-100' : 'text-slate-400'}`}>{formatRelative(message.createdAt)}</p>
                </div>
              </div>
            )
          })
        ) : (
          <p className="rounded-2xl bg-slate-50 px-3 py-4 text-sm text-slate-500">No messages yet. Say hello and suggest a time.</p>
        )}
      </div>
      {locked ? (
        <p className="mt-4 text-sm text-slate-500">This exchange is complete, so the message box is closed.</p>
      ) : (
        <form className="mt-4 flex flex-col gap-2 sm:flex-row" onSubmit={onSubmit}>
          <input
            value={body}
            onChange={(event) => setBody(event.target.value)}
            maxLength={500}
            placeholder="I can meet at the library at 4."
            className="h-11 flex-1 rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
          />
          <Button type="submit" loading={busy} disabled={!body.trim()}>
            Send
          </Button>
        </form>
      )}
    </section>
  )
}
