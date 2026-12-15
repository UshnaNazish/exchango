import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { getDataMode, initializeDataMode } from '../lib/supabase'
import { emptySeen, mergeSeen, readSeen, writeSeen } from '../utils/seen'
import * as exchangeService from '../services/exchangeService'
import * as lessonService from '../services/lessonService'
import * as reviewService from '../services/reviewService'
import * as studentService from '../services/studentService'
import { useAuth } from './AuthContext'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const { user, loading, refreshUser, logout } = useAuth()
  const [students, setStudents] = useState([])
  const [requests, setRequests] = useState([])
  const [exchanges, setExchanges] = useState([])
  const [lessons, setLessons] = useState([])
  const [messages, setMessages] = useState([])
  const [reviews, setReviews] = useState([])
  const [seen, setSeen] = useState(emptySeen)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const [dataMode, setDataMode] = useState('local')
  const [fallback, setFallback] = useState(false)
  const [busy, setBusy] = useState(false)
  const busyRef = useRef(false)
  const warned = useRef(false)

  const refresh = useCallback(async () => {
    const nextStudents = await studentService.listStudents()
    let nextRequests = []
    let nextExchanges = []
    try {
      nextRequests = await exchangeService.listRequests()
      nextExchanges = await exchangeService.listExchanges()
    } catch (err) {
      if (getDataMode() !== 'local') {
        nextRequests = []
        nextExchanges = []
      } else {
        throw err
      }
    }
    let nextLessons = []
    let nextMessages = []
    let nextReviews = []
    try {
      nextLessons = await lessonService.listLessons()
      nextMessages = await lessonService.listMessages()
      nextReviews = await reviewService.listReviews()
    } catch (err) {
      if (getDataMode() === 'local') throw err
    }
    setStudents(nextStudents)
    setRequests(nextRequests)
    setExchanges(nextExchanges)
    setLessons(nextLessons)
    setMessages(nextMessages)
    setReviews(nextReviews)
  }, [])

  useEffect(() => {
    if (loading) return undefined
    let cancelled = false
    ;(async () => {
      try {
        const result = await initializeDataMode()
        if (cancelled) return
        setDataMode(result.mode)
        setFallback(result.fallback)
        await refresh()
        if (!cancelled) setError('')
      } catch (err) {
        if (!cancelled) setError(err.message || 'Could not load Exchango.')
      } finally {
        if (!cancelled) setReady(true)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [loading, user?.id, refresh])

  useEffect(() => {
    setSeen(user?.id ? readSeen(user.id) : emptySeen())
  }, [user?.id])

  const markSeen = useCallback(
    (patch) => {
      if (!user?.id) return
      setSeen((current) => {
        const next = mergeSeen(current, patch)
        if (next === current) return current
        writeSeen(user.id, next)
        return next
      })
    },
    [user?.id],
  )

  useEffect(() => {
    if (fallback && !warned.current) {
      warned.current = true
      toast.error('Supabase is unavailable. Exchango is running in local demo mode.')
    }
  }, [fallback])

  const run = useCallback(
    async (action, successMessage) => {
      if (busyRef.current) return false
      busyRef.current = true
      setBusy(true)
      try {
        await action()
        await refresh()
        try {
          await refreshUser()
        } catch {
          // The write already succeeded. Keep going if the session refresh fails.
        }
        if (successMessage) toast.success(successMessage)
        return true
      } catch (err) {
        toast.error(err.message || 'Something went wrong.')
        return false
      } finally {
        busyRef.current = false
        setBusy(false)
      }
    },
    [refresh, refreshUser],
  )

  const addSkill = useCallback(
    (type, skill) =>
      run(
        () => studentService.addSkill(type, skill),
        type === 'offered' ? 'Added to skills you can teach.' : 'Added to skills you want to learn.',
      ),
    [run],
  )

  const removeSkill = useCallback(
    (type, skillId) => run(() => studentService.removeSkill(type, skillId), 'Skill removed.'),
    [run],
  )

  const updateProfile = useCallback(
    (patch, message = 'Profile updated.') => run(() => studentService.updateProfile(patch), message),
    [run],
  )

  const sendRequest = useCallback(
    (payload) => run(() => exchangeService.sendRequest(payload), 'Exchange request sent.'),
    [run],
  )

  const respondToRequest = useCallback(
    (requestId, status) =>
      run(
        () => exchangeService.respondToRequest(requestId, status),
        status === 'accepted' ? 'Exchange accepted.' : 'Request rejected.',
      ),
    [run],
  )

  const completeExchange = useCallback(
    async (exchangeId) => {
      const ok = await run(() => exchangeService.completeExchange(exchangeId), 'Exchange marked as completed.')
      if (ok) markSeen({ exchanges: { [exchangeId]: 'completed' } })
      return ok
    },
    [run, markSeen],
  )

  const saveLessonPlan = useCallback(
    (payload) => run(() => lessonService.saveLessonPlan(payload), 'Lesson plan saved. Your partner can see it too.'),
    [run],
  )

  const sendLessonMessage = useCallback(
    (payload) => run(() => lessonService.sendLessonMessage(payload)),
    [run],
  )

  const leaveReview = useCallback(
    (payload) => run(() => reviewService.leaveReview(payload), 'Review saved. Anyone who opens their profile can read it.'),
    [run],
  )

  const resetDemo = useCallback(async () => {
    if (busyRef.current) return null
    busyRef.current = true
    setBusy(true)
    try {
      const result = await studentService.resetDemo()
      if (!result.sessionKept) {
        await logout()
        toast.success('Demo data restored. Log in with a demo account.')
        return result
      }
      await refresh()
      await refreshUser()
      toast.success('Demo data restored.')
      return result
    } catch (err) {
      toast.error(err.message || 'Could not reset demo data.')
      return null
    } finally {
      busyRef.current = false
      setBusy(false)
    }
  }, [logout, refresh, refreshUser])

  const value = useMemo(
    () => ({
      students,
      requests,
      exchanges,
      lessons,
      messages,
      reviews,
      seen,
      markSeen,
      ready,
      error,
      dataMode,
      busy,
      refresh,
      addSkill,
      removeSkill,
      updateProfile,
      sendRequest,
      respondToRequest,
      completeExchange,
      saveLessonPlan,
      sendLessonMessage,
      leaveReview,
      resetDemo,
    }),
    [
      students,
      requests,
      exchanges,
      lessons,
      messages,
      reviews,
      seen,
      markSeen,
      ready,
      error,
      dataMode,
      busy,
      refresh,
      addSkill,
      removeSkill,
      updateProfile,
      sendRequest,
      respondToRequest,
      completeExchange,
      saveLessonPlan,
      sendLessonMessage,
      leaveReview,
      resetDemo,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const value = useContext(AppContext)
  if (!value) throw new Error('useApp must be used within AppProvider')
  return value
}
