import { useEffect, useState } from 'react'
import { useApp } from '../../context/AppContext'
import { exchangePerspective } from '../../utils/exchangeRules'
import Button from '../common/Button'
import { fieldClass } from '../common/Form'

export default function ReviewComposer({ exchange, userId, students }) {
  const { reviews, leaveReview } = useApp()
  const view = exchangePerspective(exchange, userId, students)
  const existing = reviews.find((review) => review.exchangeId === exchange.id && review.authorId === userId)
  const partner = view.partner
  const firstName = partner?.fullName?.split(' ')[0] || 'them'
  const skillName = view.learn?.name || 'a skill'
  const [body, setBody] = useState(existing?.body || '')
  const [pending, setPending] = useState(false)

  useEffect(() => {
    setBody(existing?.body || '')
  }, [existing?.body])

  if (exchange.status !== 'completed') return null

  async function onSubmit(event) {
    event.preventDefault()
    setPending(true)
    await leaveReview({ exchangeId: exchange.id, body })
    setPending(false)
  }

  return (
    <form className="mt-4 rounded-2xl bg-slate-50 p-3" noValidate onSubmit={onSubmit}>
      <p className="text-sm font-semibold text-slate-900">Review {partner?.fullName || 'your partner'}</p>
      <p className="mt-1 text-xs leading-5 text-slate-500">
        One line about what you learned. It appears on their profile for every student who visits it.
      </p>
      <input
        value={body}
        maxLength={140}
        placeholder={`Learned ${skillName} from ${firstName}`}
        className={`${fieldClass} mt-3 h-11`}
        onChange={(event) => setBody(event.target.value)}
      />
      <div className="mt-2 flex items-center justify-between gap-3">
        <span className="text-xs text-slate-400">{body.trim().length}/140</span>
        <Button type="submit" size="sm" loading={pending}>
          {existing ? 'Update review' : 'Post review'}
        </Button>
      </div>
    </form>
  )
}
