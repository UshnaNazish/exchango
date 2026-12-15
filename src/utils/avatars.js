const PALETTES = [
  ['#1f45c4', '#0e7490'],
  ['#9a5608', '#1f45c4'],
  ['#0e7490', '#18379e'],
  ['#d49214', '#0f766e'],
  ['#163a9a', '#c47a10'],
  ['#155e75', '#1f45c4'],
  ['#7c450c', '#0e7490'],
  ['#1e3a8a', '#9a5608'],
]

export function initials(name) {
  return String(name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('')
}

export function createAvatar(name, index = 0) {
  const [start, end] = PALETTES[Math.abs(index) % PALETTES.length]
  const label = initials(name) || '?'
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${start}"/><stop offset="1" stop-color="${end}"/></linearGradient></defs><rect width="160" height="160" rx="80" fill="url(#g)"/><text x="80" y="96" text-anchor="middle" font-family="Arial,sans-serif" font-size="56" font-weight="700" fill="white">${label}</text></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export function coverClass(id = '') {
  const covers = [
    'from-indigo-600 via-cyan-500 to-indigo-800',
    'from-cyan-700 via-indigo-500 to-amber-400',
    'from-indigo-700 via-sky-500 to-cyan-700',
    'from-amber-500 via-indigo-600 to-cyan-800',
  ]
  let hash = 0
  for (const char of String(id)) hash += char.charCodeAt(0)
  return covers[hash % covers.length]
}
