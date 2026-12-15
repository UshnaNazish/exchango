import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import AuthLayout from '../components/layout/AuthLayout'
import Button from '../components/common/Button'
import { Input, PasswordInput } from '../components/common/Form'
import { useApp } from '../context/AppContext'
import { usePageTitle } from '../hooks/usePageTitle'
import * as authService from '../services/authService'
import { isStrongPassword, isValidEmail } from '../utils/validation'

export default function ForgotPasswordPage() {
  usePageTitle('Forgot password')
  const { dataMode } = useApp()
  const [step, setStep] = useState('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [demoCode, setDemoCode] = useState('')
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [sentEmail, setSentEmail] = useState(false)

  async function requestCode(event) {
    event.preventDefault()
    if (!isValidEmail(email)) {
      setErrors({ email: 'Enter a valid email address.' })
      return
    }
    setErrors({})
    setSubmitting(true)
    try {
      const result = await authService.requestPasswordReset(email)
      if (result.delivery === 'email') {
        setSentEmail(true)
        toast.success('Password reset email sent.')
      } else {
        setDemoCode(result.code)
        setCode(result.code)
        setStep('reset')
        toast.success('Reset code generated for this local demo.')
      }
    } catch (error) {
      toast.error(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function reset(event) {
    event.preventDefault()
    const nextErrors = {}
    if (!code.trim()) nextErrors.code = 'Enter the reset code.'
    if (!isStrongPassword(password)) nextErrors.password = 'Use at least 8 characters with a letter and a number.'
    if (password !== confirm) nextErrors.confirm = 'Passwords do not match.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    setSubmitting(true)
    try {
      await authService.resetPassword({ email, code, password })
      toast.success('Password updated. You can log in now.')
      setStep('done')
    } catch (error) {
      toast.error(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Forgot password"
      subtitle={dataMode === 'supabase' ? 'We will email you a reset link.' : 'Local demo mode shows the reset code on this page.'}
      footer={
        <Link to="/login" className="font-semibold text-indigo-600">
          Back to log in
        </Link>
      }
    >
      {sentEmail ? (
        <p className="rounded-2xl bg-emerald-50 p-4 text-sm leading-6 text-emerald-800">
          If the address can receive mail, a reset link is on its way. Open it to choose a new password, then log in.
        </p>
      ) : null}

      {step === 'email' && !sentEmail ? (
        <form className="space-y-4" noValidate onSubmit={requestCode}>
          <Input label="Email" type="email" value={email} error={errors.email} onChange={(event) => setEmail(event.target.value)} />
          <Button type="submit" className="w-full" loading={submitting}>
            Send reset code
          </Button>
        </form>
      ) : null}

      {step === 'reset' ? (
        <form className="space-y-4" noValidate onSubmit={reset}>
          <div className="rounded-2xl bg-indigo-50 p-4 text-sm text-indigo-900">
            Local demo code for <strong>{email}</strong>: <span className="font-mono text-base font-bold">{demoCode}</span>
          </div>
          <Input label="Reset code" value={code} error={errors.code} onChange={(event) => setCode(event.target.value)} />
          <PasswordInput label="New password" value={password} error={errors.password} onChange={(event) => setPassword(event.target.value)} />
          <PasswordInput label="Confirm new password" value={confirm} error={errors.confirm} onChange={(event) => setConfirm(event.target.value)} />
          <Button type="submit" className="w-full" loading={submitting}>
            Update password
          </Button>
        </form>
      ) : null}

      {step === 'done' ? (
        <Button to="/login" className="w-full">
          Log in
        </Button>
      ) : null}
    </AuthLayout>
  )
}
