import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { useMe } from '../../hooks/useMe'
import { getReciprocalMatch } from '../../services/matchingService'
import { normalizeSkillName } from '../../utils/validation'
import Button from '../common/Button'
import Modal from '../common/Modal'
import { Select } from '../common/Form'

export default function ExchangeRequestModal({ open, receiver, onClose }) {
  const me = useMe()
  const { sendRequest, busy } = useApp()
  const [teach, setTeach] = useState('')
  const [learn, setLearn] = useState('')
  const sessionKey = open && receiver && me ? `${receiver.id}:${me.id}` : ''
  const [session, setSession] = useState('')

  if (sessionKey !== session) {
    setSession(sessionKey)
    if (sessionKey && me && receiver) {
      const reciprocal = getReciprocalMatch(me, receiver)
      const wishlist = receiver.offeredSkills.find((skill) =>
        me.desiredSkills.some((wanted) => normalizeSkillName(wanted.name) === normalizeSkillName(skill.name)),
      )
      setTeach(reciprocal?.youTeach[0]?.name || me.offeredSkills[0]?.name || '')
      setLearn(reciprocal?.youLearn[0]?.name || wishlist?.name || receiver.offeredSkills[0]?.name || '')
    }
  }

  if (!receiver || !me) return null

  const teachesWanted = receiver.desiredSkills.some((skill) => normalizeSkillName(skill.name) === normalizeSkillName(teach))
  const learnsWanted = me.desiredSkills.some((skill) => normalizeSkillName(skill.name) === normalizeSkillName(learn))
  const reciprocalPick = Boolean(teach && learn && teachesWanted && learnsWanted)

  async function onSubmit(event) {
    event.preventDefault()
    const ok = await sendRequest({
      receiverId: receiver.id,
      offeredSkillName: teach,
      requestedSkillName: learn,
    })
    if (ok) onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Exchange with ${receiver.fullName}`}
      description="Offer a skill you can teach and ask for a skill they can teach you. Money is not part of the trade."
      footer={
        me.offeredSkills.length && receiver.offeredSkills.length ? (
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" form="exchange-request-form" loading={busy} disabled={!teach || !learn}>
              Send request
            </Button>
          </div>
        ) : null
      }
    >
      {!me.offeredSkills.length ? (
        <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-800">
          Add a skill you can teach before sending a request.{' '}
          <Link to="/profile" className="font-semibold underline" onClick={onClose}>
            Update your profile
          </Link>
        </div>
      ) : !receiver.offeredSkills.length ? (
        <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">This student has not listed a skill they can teach yet.</p>
      ) : (
        <form id="exchange-request-form" className="space-y-4" onSubmit={onSubmit}>
          <Select label="You will teach" value={teach} onChange={(event) => setTeach(event.target.value)}>
            {me.offeredSkills.map((skill) => {
              const wanted = receiver.desiredSkills.some((item) => normalizeSkillName(item.name) === normalizeSkillName(skill.name))
              return (
                <option key={skill.id} value={skill.name}>
                  {skill.name}
                  {wanted ? ' · They want this' : ''}
                </option>
              )
            })}
          </Select>
          <Select label="You want to learn" value={learn} onChange={(event) => setLearn(event.target.value)}>
            {receiver.offeredSkills.map((skill) => {
              const wanted = me.desiredSkills.some((item) => normalizeSkillName(item.name) === normalizeSkillName(skill.name))
              return (
                <option key={skill.id} value={skill.name}>
                  {skill.name}
                  {wanted ? ' · On your list' : ''}
                </option>
              )
            })}
          </Select>
          <p className={`rounded-2xl px-3 py-2 text-sm ${reciprocalPick ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-50 text-slate-600'}`}>
            {reciprocalPick
              ? 'Reciprocal trade: they want what you will teach, and you want what they will teach.'
              : 'This specific trade is one-sided. A reciprocal match means each of you wants the skill the other is offering.'}
          </p>
        </form>
      )}
    </Modal>
  )
}
