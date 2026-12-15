import { backend } from './backend'

export function listLessons() {
  return backend().listLessons()
}

export function listMessages() {
  return backend().listMessages()
}

export function saveLessonPlan(payload) {
  return backend().saveLessonPlan(payload)
}

export function sendLessonMessage(payload) {
  return backend().sendLessonMessage(payload)
}
