import { normalizeSkillName } from './validation.js'

function skillNames(skills) {
  return (skills || []).map((skill) => normalizeSkillName(skill.name))
}

export function skillsOfferedThatOtherWants(offered, desired) {
  const wanted = new Set(skillNames(desired))
  return (offered || []).filter((skill) => wanted.has(normalizeSkillName(skill.name)))
}

/**
 * A reciprocal match requires both directions:
 * A offers something B wants, and B offers something A wants.
 * One-sided overlap returns null.
 */
export function getReciprocalMatch(studentA, studentB) {
  if (!studentA || !studentB || studentA.id === studentB.id) return null

  const youTeach = skillsOfferedThatOtherWants(studentA.offeredSkills, studentB.desiredSkills)
  const youLearn = skillsOfferedThatOtherWants(studentB.offeredSkills, studentA.desiredSkills)

  if (youTeach.length === 0 || youLearn.length === 0) return null

  const coverA = youLearn.length / Math.max(studentA.desiredSkills?.length || 0, 1)
  const coverB = youTeach.length / Math.max(studentB.desiredSkills?.length || 0, 1)
  const percentage = Math.max(1, Math.min(100, Math.round(((coverA + coverB) / 2) * 100)))

  return {
    student: studentB,
    percentage,
    youTeach,
    youLearn,
  }
}

export function findReciprocalMatches(student, students) {
  return (students || [])
    .map((other) => getReciprocalMatch(student, other))
    .filter(Boolean)
    .sort((a, b) => b.percentage - a.percentage || a.student.fullName.localeCompare(b.student.fullName))
}

export function countReciprocalPairs(students) {
  const list = students || []
  let count = 0
  for (let i = 0; i < list.length; i += 1) {
    for (let j = i + 1; j < list.length; j += 1) {
      if (getReciprocalMatch(list[i], list[j])) count += 1
    }
  }
  return count
}
