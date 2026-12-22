import { useQueryClient } from '@tanstack/react-query'
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import toast from 'react-hot-toast'
import { clearSession, getStoredUser, getToken, SESSION_EXPIRED_EVENT, startSession, storeUser } from 'src/lib/session'
import { authApi, type RegisterInput } from 'src/services/account'
import type { AuthUser } from 'src/types'

type AuthContextValue = {
  user: AuthUser | null
  loading: boolean
  login: (credentials: { email: string; password: string; remember: boolean }) => Promise<void>
  register: (input: RegisterInput) => Promise<void>
  enterDemo: () => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const queryClient = useQueryClient()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  const loadUser = useCallback(async () => {
    const current = await authApi.me()
    storeUser(current)
    setUser(current)
  }, [])

  const logout = useCallback(() => {
    clearSession()
    setUser(null)
    queryClient.clear()
  }, [queryClient])

  // Muestra enseguida los datos guardados y los revalida, porque los permisos pudieron cambiar.
  useEffect(() => {
    const restore = async () => {
      if (getToken()) {
        const stored = getStoredUser()
        if (stored) {
          setUser(stored)
          setLoading(false)
        }
        await loadUser().catch(() => {
          if (!stored) clearSession()
        })
      }
      setLoading(false)
    }

    void restore()
  }, [loadUser])

  useEffect(() => {
    const handleExpired = () => {
      logout()
      toast.error('Tu sesión venció. Volvé a ingresar.')
    }
    window.addEventListener(SESSION_EXPIRED_EVENT, handleExpired)

    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, handleExpired)
  }, [logout])

  const signIn = useCallback(
    async (token: string, options: Parameters<typeof startSession>[1]) => {
      startSession(token, options)
      try {
        await loadUser()
      } catch (error) {
        clearSession()
        throw error
      }
    },
    [loadUser]
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      logout,
      login: async ({ email, password, remember }) => {
        const { accessToken } = await authApi.login(email, password)
        await signIn(accessToken, { remember })
      },
      register: async input => {
        const { accessToken } = await authApi.register(input)
        await signIn(accessToken, { remember: true })
      },
      enterDemo: () => signIn('demo', { remember: false, demo: true })
    }),
    [user, loading, logout, signIn]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth debe usarse dentro de <AuthProvider>')

  return context
}
