import { Search } from 'lucide-react'
import { CATEGORIES } from '../../data/constants'
import { fieldClass } from '../common/Form'
import Button from '../common/Button'

export default function FilterBar({ filters, offeredOptions, desiredOptions, onChange, onReset }) {
  function update(patch) {
    onChange({ ...filters, ...patch })
  }

  return (
    <div className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80 sm:p-5">
      <div className="grid gap-3 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Search by name or skill</span>
          <span className="relative block">
            <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
            <input
              value={filters.query}
              onChange={(event) => update({ query: event.target.value })}
              placeholder="Ushna, Python, photography..."
              className={`${fieldClass} pl-9`}
            />
          </span>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Category</span>
          <select className={fieldClass} value={filters.category} onChange={(event) => update({ category: event.target.value })}>
            <option value="all">All categories</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Category applies to</span>
          <select className={fieldClass} value={filters.scope} onChange={(event) => update({ scope: event.target.value })}>
            <option value="any">Offered or wanted</option>
            <option value="offered">Offered skills only</option>
            <option value="desired">Desired skills only</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Sort</span>
          <select className={fieldClass} value={filters.sort} onChange={(event) => update({ sort: event.target.value })}>
            <option value="recent">Recently joined</option>
            <option value="name">Name</option>
          </select>
        </label>
      </div>
      <div className="mt-3 grid gap-3 md:grid-cols-[1fr_1fr_auto]">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Offered skill</span>
          <select className={fieldClass} value={filters.offered} onChange={(event) => update({ offered: event.target.value })}>
            <option value="all">Any offered skill</option>
            {offeredOptions.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Desired skill</span>
          <select className={fieldClass} value={filters.desired} onChange={(event) => update({ desired: event.target.value })}>
            <option value="all">Any desired skill</option>
            {desiredOptions.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <div className="flex items-end">
          <Button variant="secondary" className="w-full md:w-auto" onClick={onReset}>
            Reset filters
          </Button>
        </div>
      </div>
    </div>
  )
}
