import Button from './Button'
import { cn } from '../../utils/format'

export default function EmptyState({ icon: Icon, title, description, actionLabel, to, onClick, compact = false }) {
  return (
    <div className={cn('flex flex-col items-center px-6 text-center', compact ? 'py-8' : 'rounded-3xl bg-white py-14 ring-1 ring-slate-200')}>
      {Icon ? (
        <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <Icon size={22} />
        </span>
      ) : null}
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      {description ? <p className="mt-1 max-w-md text-sm leading-6 text-slate-500">{description}</p> : null}
      {actionLabel && to ? (
        <Button to={to} className="mt-5" size="sm">
          {actionLabel}
        </Button>
      ) : null}
      {actionLabel && onClick ? (
        <Button className="mt-5" size="sm" onClick={onClick}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  )
}
