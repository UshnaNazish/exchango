import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import AuthLayout from '../components/layout/AuthLayout'
import Button from '../components/common/Button'
import { Input, PasswordInput } from '../components/common/Form'
import { UNIVERSITIES } from '../data/constants'
import { useAuth } from '../context/AuthContext'
import { usePageTitle } from '../hooks/usePageTitle'
import { validateSignup } from '../utils/validation'

const INITIAL = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
  university: '',
  department: '',
}

export default function SignupPage() {
  usePageTitle('Sign up')
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState(INITIAL)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  function update(key, value) {
    setValues((current) => ({ ...current, [key]: value }))
  }

  async function onSubmit(event) {
    event.preventDefault()
    const nextErrors = validateSignup(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) {
      toast.error('Please fix the highlighted fields.')
      return
    }
    setSubmitting(true)
    try {
      await signup(values)
      toast.success('Account created. Add the skills you can teach and want to learn.')
      navigate('/profile', { replace: true })
    } catch (error) {
      toast.error(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Sign up"
      subtitle="Create a student profile. You can teach what you know and learn what you want, without paying anyone."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-indigo-600">
            Log in
          </Link>
        </>
      }
    >
      <form className="space-y-4" noValidate onSubmit={onSubmit}>
        <Input label="Full name" autoComplete="name" value={values.fullName} error={errors.fullName} onChange={(event) => update('fullName', event.target.value)} />
        <Input label="Email" type="email" autoComplete="email" value={values.email} error={errors.email} onChange={(event) => update('email', event.target.value)} />
        <PasswordInput
          label="Password"
          autoComplete="new-password"
          hint="At least 8 characters, with a letter and a number."
          value={values.password}
          error={errors.password}
          onChange={(event) => update('password', event.target.value)}
        />
        <PasswordInput
          label="Confirm password"
          autoComplete="new-password"
          value={values.confirmPassword}
          error={errors.confirmPassword}
          onChange={(event) => update('confirmPassword', event.target.value)}
        />
        <Input
          label="University"
          list="universities"
          autoComplete="organization"
          value={values.university}
          error={errors.university}
          onChange={(event) => update('university', event.target.value)}
        />
        <datalist id="universities">
          {UNIVERSITIES.map((university) => (
            <option key={university} value={university} />
          ))}
        </datalist>
        <Input label="Department" value={values.department} error={errors.department} onChange={(event) => update('department', event.target.value)} />
        <Button type="submit" className="w-full" loading={submitting}>
          Sign up
        </Button>
      </form>
    </AuthLayout>
  )
}
