import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { me } from '../api/auth'
import { clearToken, getToken, setToken } from './tokenStorage'
import { clearUser, getUser, setUser } from './userStorage'
import type { AuthUser, UserRole } from './types'

type AuthState = {
  token: string | null
  user: AuthUser | null
}

type AuthContextValue = {
  token: string | null
  user: AuthUser | null
  isAuthenticated: boolean
  hasRole: (roles: UserRole[]) => boolean
  setSession: (session: { token: string; user: AuthUser }) => void
  clearSession: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>(() => ({
    token: getToken(),
    user: getUser(),
  }))

  useEffect(() => {
    let cancelled = false

    async function bootstrap() {
      if (!state.token) return
      if (state.user) return

      try {
        const user = await me()
        if (cancelled) return
        setUser(user)
        setState({ token: state.token, user })
      } catch {
        if (cancelled) return
        clearToken()
        clearUser()
        setState({ token: null, user: null })
      }
    }

    void bootstrap()

    return () => {
      cancelled = true
    }
  }, [state.token, state.user])

  const setSession = useCallback((session: { token: string; user: AuthUser }) => {
    setToken(session.token)
    setUser(session.user)
    setState({ token: session.token, user: session.user })
  }, [])

  const clearSession = useCallback(() => {
    clearToken()
    clearUser()
    setState({ token: null, user: null })
  }, [])

  const hasRole = useCallback(
    (roles: UserRole[]) => {
      if (!state.user) return false
      return roles.includes(state.user.role)
    },
    [state.user],
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      token: state.token,
      user: state.user,
      isAuthenticated: Boolean(state.token),
      hasRole,
      setSession,
      clearSession,
    }),
    [hasRole, setSession, clearSession, state.token, state.user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
