import { normalizeSkillName } from './validation.js'

export const EMPTY_FILTERS = {
  query: '',
  category: 'all',
  scope: 'any',
  offered: 'all',
  desired: 'all',
  sort: 'recent',
}

export function filtersAreActive(filters) {
  return (
    filters.query.trim() !== '' ||
    filters.category !== 'all' ||
    filters.scope !== 'any' ||
    filters.offered !== 'all' ||
    filters.desired !== 'all' ||
    filters.sort !== 'recent'
  )
}

export function uniqueSkillNames(students, type, category = 'all') {
  const names = new Map()
  ;(students || []).forEach((student) => {
    const list = type === 'offered' ? student.offeredSkills : student.desiredSkills
    ;(list || []).forEach((skill) => {
      if (category !== 'all' && skill.category !== category) return
      const key = normalizeSkillName(skill.name)
      if (!names.has(key)) names.set(key, skill.name)
    })
  })
  return [...names.values()].sort((a, b) => a.localeCompare(b))
}

function matchesQuery(student, query) {
  if (!query) return true
  const haystack = [
    student.fullName,
    student.university,
    student.department,
    ...(student.offeredSkills || []).map((skill) => skill.name),
    ...(student.desiredSkills || []).map((skill) => skill.name),
  ]
    .join(' ')
    .toLowerCase()
  return haystack.includes(query)
}

function matchesCategory(student, filters) {
  if (filters.category === 'all') return true
  const pool =
    filters.scope === 'offered'
      ? student.offeredSkills
      : filters.scope === 'desired'
        ? student.desiredSkills
        : [...(student.offeredSkills || []), ...(student.desiredSkills || [])]
  return (pool || []).some((skill) => skill.category === filters.category)
}

export function filterStudents(students, filters) {
  const query = filters.query.trim().toLowerCase()
  const result = (students || []).filter((student) => {
    if (!matchesQuery(student, query)) return false
    if (!matchesCategory(student, filters)) return false
    if (filters.offered !== 'all') {
      const wanted = normalizeSkillName(filters.offered)
      if (!(student.offeredSkills || []).some((skill) => normalizeSkillName(skill.name) === wanted)) return false
    }
    if (filters.desired !== 'all') {
      const wanted = normalizeSkillName(filters.desired)
      if (!(student.desiredSkills || []).some((skill) => normalizeSkillName(skill.name) === wanted)) return false
    }
    return true
  })

  if (filters.sort === 'name') {
    result.sort((a, b) => a.fullName.localeCompare(b.fullName))
  } else {
    result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }

  return result
}
