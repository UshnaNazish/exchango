const EMPTY = { requests: {}, messages: {}, lessons: {}, exchanges: {} }

export function emptySeen() {
  return { requests: {}, messages: {}, lessons: {}, exchanges: {} }
}

function seenKey(userId) {
  return `exchango:seen:${userId}`
}

export function readSeen(userId) {
  if (!userId) return emptySeen()
  try {
    const raw = JSON.parse(localStorage.getItem(seenKey(userId)) || 'null')
    if (!raw || typeof raw !== 'object') return emptySeen()
    return {
      requests: raw.requests || {},
      messages: raw.messages || {},
      lessons: raw.lessons || {},
      exchanges: raw.exchanges || {},
    }
  } catch {
    return emptySeen()
  }
}

export function writeSeen(userId, seen) {
  localStorage.setItem(seenKey(userId), JSON.stringify(seen))
}

export function mergeSeen(current, patch) {
  const base = current || EMPTY
  let changed = false
  const next = {
    requests: base.requests,
    messages: base.messages,
    lessons: base.lessons,
    exchanges: base.exchanges,
  }
  ;['requests', 'messages', 'lessons', 'exchanges'].forEach((key) => {
    const incoming = patch?.[key]
    if (!incoming) return
    const merged = { ...next[key] }
    Object.entries(incoming).forEach(([id, value]) => {
      if (merged[id] !== value) {
        merged[id] = value
        changed = true
      }
    })
    next[key] = merged
  })
  return changed ? next : current
}
