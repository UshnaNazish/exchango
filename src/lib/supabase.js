import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL || ''
const key = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

export const isSupabaseConfigured = Boolean(
  url.startsWith('https://') && key.length > 20 && !url.includes('your-project') && !key.includes('your-anon-key'),
)

export const supabase = isSupabaseConfigured ? createClient(url, key) : null

let runtimeMode = null
let initTask = null

export function forceLocalMode() {
  runtimeMode = 'local'
}

export function getDataMode() {
  if (runtimeMode) return runtimeMode
  if (import.meta.env.VITE_DATA_MODE === 'supabase' && isSupabaseConfigured) return 'supabase'
  return 'local'
}

async function probeSupabase() {
  if (getDataMode() !== 'supabase') return { mode: 'local', fallback: false }
  try {
    const { error } = await supabase.from('profiles').select('id').limit(1)
    if (error) throw error
    return { mode: 'supabase', fallback: false }
  } catch {
    forceLocalMode()
    return { mode: 'local', fallback: true }
  }
}

export function initializeDataMode() {
  if (!initTask) initTask = probeSupabase()
  return initTask
}
