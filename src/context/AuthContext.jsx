import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { initializeDataMode } from '../lib/supabase'
import * as authService from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        await initializeDataMode()
        const session = await authService.getSession()
        if (!cancelled) setUser(session)
      } catch {
        if (!cancelled) setUser(null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const refreshUser = useCallback(async () => {
    const session = await authService.getSession()
    setUser(session)
    return session
  }, [])

  const login = useCallback(async (email, password) => {
    const next = await authService.login(email, password)
    setUser(next)
    return next
  }, [])

  const signup = useCallback(async (payload) => {
    const next = await authService.signup(payload)
    setUser(next)
    return next
  }, [])

  const logout = useCallback(async () => {
    await authService.logout()
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, loading, login, signup, logout, refreshUser }),
    [user, loading, login, signup, logout, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used within AuthProvider')
  return value
}
