const SALT = 'exchango.v1'

export async function hashPassword(password) {
  const encoded = new TextEncoder().encode(`${SALT}:${password}`)
  const digest = await crypto.subtle.digest('SHA-256', encoded)
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

export async function verifyPassword(password, hash) {
  const next = await hashPassword(password)
  return next === hash
}
