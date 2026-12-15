import { backend } from './backend'

export function listReviews() {
  return backend().listReviews()
}

export function leaveReview(payload) {
  return backend().leaveReview(payload)
}
