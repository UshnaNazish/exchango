import { useMemo, useState } from 'react'
import { Store } from 'lucide-react'
import FilterBar from '../components/marketplace/FilterBar'
import StudentCard from '../components/marketplace/StudentCard'
import EmptyState from '../components/common/EmptyState'
import PageHeader from '../components/common/PageHeader'
import { useApp } from '../context/AppContext'
import { usePageTitle } from '../hooks/usePageTitle'
import { EMPTY_FILTERS, filterStudents, filtersAreActive, uniqueSkillNames } from '../utils/filters'

export default function MarketplacePage() {
  usePageTitle('Skill Marketplace')
  const { students } = useApp()
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const offeredOptions = useMemo(() => uniqueSkillNames(students, 'offered', filters.category), [students, filters.category])
  const desiredOptions = useMemo(() => uniqueSkillNames(students, 'desired', filters.category), [students, filters.category])
  const offeredOk = filters.offered === 'all' || offeredOptions.includes(filters.offered)
  const desiredOk = filters.desired === 'all' || desiredOptions.includes(filters.desired)
  const activeFilters =
    offeredOk && desiredOk
      ? filters
      : {
          ...filters,
          offered: offeredOk ? filters.offered : 'all',
          desired: desiredOk ? filters.desired : 'all',
        }
  if (activeFilters !== filters) setFilters(activeFilters)
  const results = useMemo(() => filterStudents(students, activeFilters), [students, activeFilters])

  return (
    <div>
      <PageHeader
        eyebrow="Marketplace"
        title="Skill Marketplace"
        description="Every registered student is here. Search by name or skill, then narrow by category, offered skills, or desired skills."
      />
      <FilterBar
        filters={activeFilters}
        offeredOptions={offeredOptions}
        desiredOptions={desiredOptions}
        onChange={setFilters}
        onReset={() => setFilters(EMPTY_FILTERS)}
      />
      <p className="mt-4 text-sm text-slate-500">
        Showing {results.length} of {students.length} students
        {filtersAreActive(filters) ? ' with your filters applied.' : '.'}
      </p>
      {results.length ? (
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {results.map((student) => (
            <StudentCard key={student.id} student={student} />
          ))}
        </div>
      ) : (
        <div className="mt-4">
          <EmptyState
            icon={Store}
            title="No students match these filters"
            description="Try another skill, switch the category scope, or reset everything."
            actionLabel="Reset filters"
            onClick={() => setFilters(EMPTY_FILTERS)}
          />
        </div>
      )}
    </div>
  )
}
