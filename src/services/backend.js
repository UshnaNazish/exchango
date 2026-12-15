import { getDataMode } from '../lib/supabase'
import * as localDb from './localDb'
import * as supabaseApi from './supabaseApi'

export function backend() {
  return getDataMode() === 'supabase' ? supabaseApi : localDb
}
