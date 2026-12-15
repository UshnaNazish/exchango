import { useId, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { CATEGORIES, SKILL_SUGGESTIONS } from '../../data/constants'
import { useApp } from '../../context/AppContext'
import { normalizeSkillName } from '../../utils/validation'
import Button from '../common/Button'
import { Select } from '../common/Form'
import { fieldClass } from '../common/Form'
import { SkillBadge } from '../common/SkillBadge'

export default function SkillEditor({ type, skills }) {
  const { addSkill, removeSkill } = useApp()
  const listId = useId()
  const [name, setName] = useState('')
  const [category, setCategory] = useState('Programming')
  const [pendingId, setPendingId] = useState('')
  const title = type === 'offered' ? 'Skills you can teach' : 'Skills you want to learn'
  const helper = type === 'offered' ? 'Students can request to learn these from you.' : 'Matches look for students who offer these.'

  function onName(value) {
    setName(value)
    const match = SKILL_SUGGESTIONS.find((skill) => normalizeSkillName(skill.name) === normalizeSkillName(value))
    if (match) setCategory(match.category)
  }

  async function onSubmit(event) {
    event.preventDefault()
    const ok = await addSkill(type, { name, category })
    if (ok) setName('')
  }

  async function onRemove(id) {
    setPendingId(id)
    await removeSkill(type, id)
    setPendingId('')
  }

  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6">
      <h2 className="text-lg font-bold text-slate-900">{title}</h2>
      <p className="mt-1 text-sm text-slate-500">{helper}</p>
      <ul className="mt-4 space-y-2">
        {skills.length ? (
          skills.map((skill) => (
            <li key={skill.id} className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 px-3 py-2">
              <span className="flex flex-wrap items-center gap-2">
                <SkillBadge skill={skill} />
                <span className="text-xs text-slate-400">{skill.category}</span>
              </span>
              <button
                type="button"
                className="rounded-lg p-2 text-slate-400 hover:bg-white hover:text-rose-600"
                onClick={() => onRemove(skill.id)}
                disabled={pendingId === skill.id}
                aria-label={`Remove ${skill.name}`}
              >
                <Trash2 size={16} />
              </button>
            </li>
          ))
        ) : (
          <li className="text-sm text-slate-400">Nothing here yet.</li>
        )}
      </ul>
      <form className="mt-4 grid gap-3 sm:grid-cols-[1fr_180px_auto]" onSubmit={onSubmit}>
        <label>
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Skill name</span>
          <input className={fieldClass} list={listId} value={name} onChange={(event) => onName(event.target.value)} placeholder="Python Programming" />
          <datalist id={listId}>
            {SKILL_SUGGESTIONS.map((skill) => (
              <option key={skill.name} value={skill.name} />
            ))}
          </datalist>
        </label>
        <Select label="Category" value={category} onChange={(event) => setCategory(event.target.value)}>
          {CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </Select>
        <div className="flex items-end">
          <Button type="submit" className="w-full sm:w-auto">
            <span>Add skill</span>
          </Button>
        </div>
      </form>
    </section>
  )
}
