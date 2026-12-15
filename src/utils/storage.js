export const KEYS = {
  users: 'exchango:users',
  session: 'exchango:session',
  requests: 'exchango:requests',
  exchanges: 'exchango:exchanges',
  lessons: 'exchango:lessons',
  messages: 'exchango:messages',
  reviews: 'exchango:reviews',
  resetCodes: 'exchango:reset-codes',
  seedVersion: 'exchango:seed-version',
}

export function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    throw new Error('Browser storage is full. Remove a profile photo or reset demo data in Settings.')
  }
}

export function remove(key) {
  localStorage.removeItem(key)
}
