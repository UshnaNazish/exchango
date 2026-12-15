import { backend } from './backend'

export function listStudents() {
  return backend().listStudents()
}

export function updateProfile(patch) {
  return backend().updateProfile(patch)
}

export function addSkill(type, skill) {
  return backend().addSkill(type, skill)
}

export function removeSkill(type, skillId) {
  return backend().removeSkill(type, skillId)
}

export function resetDemo() {
  return backend().resetDemo()
}
