import { useId, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { cn } from '../../utils/format'

export const fieldClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500'

function FieldShell({ id, label, hint, error, children }) {
  return (
    <div>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
          {label}
        </label>
      )}
      {children}
      {error ? <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p> : null}
      {hint && !error ? <p className="mt-1.5 text-xs text-slate-500">{hint}</p> : null}
    </div>
  )
}

export function Input({ label, hint, error, className = '', id, ...props }) {
  const generated = useId()
  const inputId = id || generated
  return (
    <FieldShell id={inputId} label={label} hint={hint} error={error}>
      <input id={inputId} className={cn(fieldClass, error && 'border-rose-300', className)} {...props} />
    </FieldShell>
  )
}

export function TextArea({ label, hint, error, className = '', id, ...props }) {
  const generated = useId()
  const inputId = id || generated
  return (
    <FieldShell id={inputId} label={label} hint={hint} error={error}>
      <textarea id={inputId} className={cn(fieldClass, 'min-h-28 resize-y', error && 'border-rose-300', className)} {...props} />
    </FieldShell>
  )
}

export function Select({ label, hint, error, className = '', id, children, ...props }) {
  const generated = useId()
  const inputId = id || generated
  return (
    <FieldShell id={inputId} label={label} hint={hint} error={error}>
      <select id={inputId} className={cn(fieldClass, error && 'border-rose-300', className)} {...props}>
        {children}
      </select>
    </FieldShell>
  )
}

export function PasswordInput({ label, hint, error, id, ...props }) {
  const [visible, setVisible] = useState(false)
  const generated = useId()
  const inputId = id || generated
  return (
    <FieldShell id={inputId} label={label} hint={hint} error={error}>
      <div className="relative">
        <input
          id={inputId}
          type={visible ? 'text' : 'password'}
          className={cn(fieldClass, 'pr-11', error && 'border-rose-300')}
          {...props}
        />
        <button
          type="button"
          className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-700"
          onClick={() => setVisible((value) => !value)}
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </FieldShell>
  )
}
