import { cn } from '../../utils/format'

export default function Tabs({ tabs, value, onChange }) {
  return (
    <div className="inline-flex max-w-full gap-1 overflow-x-auto rounded-2xl bg-slate-100 p-1">
      {tabs.map((tab) => {
        const active = value === tab.value
        return (
          <button
            key={tab.value}
            type="button"
            onClick={() => onChange(tab.value)}
            className={cn(
              'rounded-xl px-4 py-2 text-sm font-semibold whitespace-nowrap transition',
              active ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-800',
            )}
          >
            {tab.label}
            {typeof tab.count === 'number' ? (
              <span className={cn('ml-2 rounded-full px-2 py-0.5 text-xs', active ? 'bg-indigo-50 text-indigo-700' : 'bg-white text-slate-500')}>
                {tab.count}
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
