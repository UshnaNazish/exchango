import { backend } from './backend'

export function signup(payload) {
  return backend().signup(payload)
}

export function login(email, password) {
  return backend().login(email, password)
}

export function logout() {
  return backend().logout()
}

export function getSession() {
  return backend().getSession()
}

export function requestPasswordReset(email) {
  return backend().requestPasswordReset(email)
}

export function resetPassword(payload) {
  return backend().resetPassword(payload)
}

export function updatePassword(currentPassword, nextPassword) {
  return backend().updatePassword(currentPassword, nextPassword)
}
