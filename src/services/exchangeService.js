import { backend } from './backend'

export function listRequests() {
  return backend().listRequests()
}

export function listExchanges() {
  return backend().listExchanges()
}

export function sendRequest(payload) {
  return backend().sendRequest(payload)
}

export function respondToRequest(requestId, status) {
  return backend().respondToRequest(requestId, status)
}

export function completeExchange(exchangeId) {
  return backend().completeExchange(exchangeId)
}
