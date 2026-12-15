import { useState } from 'react'
import { Camera, Mail, Pencil } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import SkillEditor from '../components/profile/SkillEditor'
import Avatar from '../components/common/Avatar'
import Button from '../components/common/Button'
import EmptyState from '../components/common/EmptyState'
import { Input, TextArea } from '../components/common/Form'
import { SkillGroup } from '../components/common/SkillBadge'
import ExchangeRequestModal from '../components/exchanges/ExchangeRequestModal'
import ProfileReviews from '../components/reviews/ProfileReviews'
import { UNIVERSITIES } from '../data/constants'
import { useApp } from '../context/AppContext'
import { useMe } from '../hooks/useMe'
import { usePageTitle } from '../hooks/usePageTitle'
import { coverClass } from '../utils/avatars'
import { formatDate } from '../utils/format'
import { validateProfile } from '../utils/validation'

export default function ProfilePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const me = useMe()
  const { students, reviews, updateProfile } = useApp()
  const student = id ? students.find((item) => item.id === id) : me
  const isOwn = Boolean(student && me && student.id === me.id)
  const [editing, setEditing] = useState(false)
  const [requestOpen, setRequestOpen] = useState(false)
  const [form, setForm] = useState(null)
  const [errors, setErrors] = useState({})
  usePageTitle(isOwn ? 'My Profile' : student?.fullName || 'Profile')

  function beginEdit() {
    if (!student) return
    setForm({
      fullName: student.fullName,
      university: student.university,
      department: student.department,
      bio: student.bio || '',
    })
    setErrors({})
    setEditing(true)
  }

  if (!student) {
    return (
      <EmptyState
        title="Student not found"
        description="That profile is not in the current campus data."
        actionLabel="Back to marketplace"
        to="/marketplace"
      />
    )
  }

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function onSave(event) {
    event.preventDefault()
    const nextErrors = validateProfile(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    const ok = await updateProfile({
      fullName: form.fullName,
      university: form.university,
      department: form.department,
      bio: form.bio,
    })
    if (ok) setEditing(false)
  }

  function onPhoto(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Upload an image file.')
      return
    }
    if (file.size > 400 * 1024) {
      toast.error('Image must be under 400 KB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => updateProfile({ avatarUrl: reader.result }, 'Profile photo updated.')
    reader.readAsDataURL(file)
  }

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200/80">
        <div className={`h-32 bg-gradient-to-r ${coverClass(student.id)}`} />
        <div className="px-5 pb-6 sm:px-8">
          <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <div className="relative">
                <Avatar name={student.fullName} src={student.avatarUrl} size="xl" className="h-28 w-28 ring-4" />
                {isOwn ? (
                  <label className="absolute right-0 bottom-0 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-slate-900 text-white shadow-lg">
                    <Camera size={16} />
                    <span className="sr-only">Upload profile photo</span>
                    <input type="file" accept="image/*" className="hidden" onChange={onPhoto} />
                  </label>
                ) : null}
              </div>
              <div className="pb-1">
                <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">{student.fullName}</h1>
                <p className="text-sm text-slate-500">
                  {student.university} · {student.department}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {isOwn ? (
                <Button variant={editing ? 'secondary' : 'primary'} onClick={() => (editing ? setEditing(false) : beginEdit())}>
                  <Pencil size={16} /> {editing ? 'Close editor' : 'Edit profile'}
                </Button>
              ) : (
                <>
                  <Button variant="secondary" onClick={() => navigate('/marketplace')}>
                    Back
                  </Button>
                  <Button onClick={() => setRequestOpen(true)}>Send request</Button>
                </>
              )}
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-4 text-sm text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Mail size={15} /> {student.email}
            </span>
            <span>Joined {formatDate(student.createdAt)}</span>
            <span>ID {student.id.slice(0, 8)}</span>
          </div>
          {!editing ? <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600">{student.bio || 'No bio yet.'}</p> : null}
        </div>
      </section>

      {isOwn && editing && form ? (
        <form className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6" noValidate onSubmit={onSave}>
          <div className="grid gap-4 md:grid-cols-2">
            <Input label="Full name" value={form.fullName} error={errors.fullName} onChange={(event) => update('fullName', event.target.value)} />
            <Input label="Email" value={student.email} disabled />
            <Input label="University" list="profile-universities" value={form.university} error={errors.university} onChange={(event) => update('university', event.target.value)} />
            <Input label="Department" value={form.department} error={errors.department} onChange={(event) => update('department', event.target.value)} />
          </div>
          <div className="mt-4">
            <TextArea label="Bio" value={form.bio} error={errors.bio} maxLength={280} onChange={(event) => update('bio', event.target.value)} />
            <p className="mt-1 text-right text-xs text-slate-400">{form.bio.length}/280</p>
          </div>
          <datalist id="profile-universities">
            {UNIVERSITIES.map((university) => (
              <option key={university} value={university} />
            ))}
          </datalist>
          <div className="mt-4 flex gap-2">
            <Button type="submit">Save profile</Button>
            <Button
              variant="secondary"
              onClick={() => {
                setEditing(false)
                setErrors({})
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : null}

      {isOwn ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <SkillEditor type="offered" skills={student.offeredSkills} />
          <SkillEditor type="desired" skills={student.desiredSkills} />
        </div>
      ) : (
        <div className="grid gap-6 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:grid-cols-2 sm:p-6">
          <SkillGroup title="Offers to teach" skills={student.offeredSkills} />
          <SkillGroup title="Wants to learn" skills={student.desiredSkills} />
        </div>
      )}

      <ProfileReviews student={student} reviews={reviews} students={students} />

      {!isOwn ? <ExchangeRequestModal open={requestOpen} receiver={student} onClose={() => setRequestOpen(false)} /> : null}
    </div>
  )
}
