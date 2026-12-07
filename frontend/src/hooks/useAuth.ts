import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import type { ReactNode } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import {
  getCurrentSession,
  onAuthChange,
  signIn,
  signOut,
  signUp,
} from '../features/auth/authService'
import type { AuthContextValue, LoginCredentials, RegisterData } from '../features/auth/authTypes'

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    getCurrentSession()
      .then((current) => {
        if (!active) return
        setSession(current)
        setUser(current?.user ?? null)
      })
      .catch(() => {
        if (!active) return
        setSession(null)
        setUser(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    const unsubscribe = onAuthChange((_event, newSession) => {
      setSession(newSession)
      setUser(newSession?.user ?? null)
      setLoading(false)
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  const login = useCallback(async (credentials: LoginCredentials) => {
    await signIn(credentials)
  }, [])

  const register = useCallback(async (data: RegisterData) => {
    const result = await signUp(data)
    // no session back means email confirmation is turned on in Supabase
    return { needsConfirmation: !result.session }
  }, [])

  const logout = useCallback(async () => {
    await signOut()
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ user, session, loading, login, register, logout }),
    [user, session, loading, login, register, logout],
  )

  return createElement(AuthContext.Provider, { value }, children)
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return context
}
