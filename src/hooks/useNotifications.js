import { useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { useMe } from './useMe'
import { buildNotifications } from '../utils/notifications'

export function useNotifications() {
  const me = useMe()
  const { students, requests, messages, lessons, exchanges, seen } = useApp()
  return useMemo(
    () => buildNotifications({ me, students, requests, messages, lessons, exchanges, seen: seen || {} }),
    [me, students, requests, messages, lessons, exchanges, seen],
  )
}
