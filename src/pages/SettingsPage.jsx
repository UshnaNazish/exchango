import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import Button from '../components/common/Button'
import { PasswordInput } from '../components/common/Form'
import Modal from '../components/common/Modal'
import PageHeader from '../components/common/PageHeader'
import { useApp } from '../context/AppContext'
import { useMe } from '../hooks/useMe'
import { usePageTitle } from '../hooks/usePageTitle'
import * as authService from '../services/authService'
import { cn } from '../utils/format'
import { isStrongPassword } from '../utils/validation'

function Switch({ checked, onClick, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onClick}
      className="flex w-full items-center justify-between gap-4 rounded-2xl bg-slate-50 px-4 py-3 text-left"
    >
      <span className="text-sm font-medium text-slate-800">{label}</span>
      <span className={cn('relative h-6 w-11 rounded-full transition', checked ? 'bg-indigo-600' : 'bg-slate-300')}>
        <span className={cn('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition', checked ? 'left-5' : 'left-0.5')} />
      </span>
    </button>
  )
}

export default function SettingsPage() {
  usePageTitle('Settings')
  const me = useMe()
  const navigate = useNavigate()
  const { dataMode, updateProfile, resetDemo, busy } = useApp()
  const [currentPassword, setCurrentPassword] = useState('')
  const [nextPassword, setNextPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [savingPassword, setSavingPassword] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)

  if (!me) return null

  async function onPassword(event) {
    event.preventDefault()
    const nextErrors = {}
    if (!currentPassword) nextErrors.currentPassword = 'Enter your current password.'
    if (!isStrongPassword(nextPassword)) nextErrors.nextPassword = 'Use at least 8 characters with a letter and a number.'
    if (nextPassword !== confirmPassword) nextErrors.confirmPassword = 'Passwords do not match.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    setSavingPassword(true)
    try {
      await authService.updatePassword(currentPassword, nextPassword)
      toast.success('Password updated.')
      setCurrentPassword('')
      setNextPassword('')
      setConfirmPassword('')
    } catch (error) {
      toast.error(error.message)
    } finally {
      setSavingPassword(false)
    }
  }

  async function onReset() {
    const result = await resetDemo()
    setConfirmReset(false)
    if (result && !result.sessionKept) navigate('/login')
  }

  return (
    <div>
      <PageHeader eyebrow="Account" title="Settings" description="Manage your password, alerts, and the demo data stored in this browser." />
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6">
          <h2 className="text-lg font-bold text-slate-900">Account</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Name</dt>
              <dd className="font-medium text-slate-900">{me.fullName}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Email</dt>
              <dd className="font-medium text-slate-900">{me.email}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Data mode</dt>
              <dd className="font-medium text-slate-900">{dataMode === 'supabase' ? 'Supabase' : 'Local demo'}</dd>
            </div>
          </dl>
          <p className="mt-4 text-sm leading-6 text-slate-500">
            {dataMode === 'supabase'
              ? 'Profiles, skills, and exchanges are stored in your Supabase project.'
              : 'This browser keeps accounts, requests, and exchanges in LocalStorage. Refreshing the page will not log you out.'}
          </p>
        </section>

        <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6">
          <h2 className="text-lg font-bold text-slate-900">Notifications</h2>
          <p className="mt-1 mb-4 text-sm text-slate-500">
            The bell and the menu show a number for anything you have not opened yet. Request alerts cover new requests and replies. Exchange updates cover lesson plans and completed swaps. New chat messages always show on Lessons.
          </p>
          <div className="space-y-2">
            <Switch
              checked={me.notifications?.requests !== false}
              label="Request alerts"
              onClick={() => updateProfile({ notifications: { requests: !(me.notifications?.requests !== false) } }, 'Preferences saved.')}
            />
            <Switch
              checked={me.notifications?.updates !== false}
              label="Exchange updates"
              onClick={() => updateProfile({ notifications: { updates: !(me.notifications?.updates !== false) } }, 'Preferences saved.')}
            />
          </div>
        </section>

        <form className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6" noValidate onSubmit={onPassword}>
          <h2 className="text-lg font-bold text-slate-900">Change password</h2>
          <div className="mt-4 space-y-4">
            <PasswordInput label="Current password" value={currentPassword} error={errors.currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} />
            <PasswordInput label="New password" value={nextPassword} error={errors.nextPassword} onChange={(event) => setNextPassword(event.target.value)} />
            <PasswordInput label="Confirm new password" value={confirmPassword} error={errors.confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
            <Button type="submit" loading={savingPassword}>
              Update password
            </Button>
          </div>
        </form>

        <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-rose-100 sm:p-6">
          <h2 className="text-lg font-bold text-slate-900">Demo data</h2>
          {dataMode === 'local' ? (
            <>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Restore the eight sample students and clear requests, exchanges, lessons, and reviews made during this demo. Ushna and Ali keep the same logins.
              </p>
              <Button className="mt-4" variant="danger" onClick={() => setConfirmReset(true)}>
                Reset demo data
              </Button>
            </>
          ) : (
            <p className="mt-2 text-sm leading-6 text-slate-500">Demo reset is part of local mode. In Supabase, manage rows from the SQL editor.</p>
          )}
        </section>
      </div>

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset the demo?"
        description="This clears local requests and exchanges and restores the original eight student profiles."
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setConfirmReset(false)}>
              Cancel
            </Button>
            <Button variant="danger" loading={busy} onClick={onReset}>
              Reset demo data
            </Button>
          </div>
        }
      />
    </div>
  )
}
