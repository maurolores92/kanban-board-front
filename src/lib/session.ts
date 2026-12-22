import type { AuthUser } from 'src/types'

const TOKEN_KEY = 'kanban.token'
const USER_KEY = 'kanban.user'
const DEMO_KEY = 'kanban.demo'

export const SESSION_EXPIRED_EVENT = 'kanban:session-expired'

const isBrowser = () => typeof window !== 'undefined'

const read = (key: string): string | null => {
  if (!isBrowser()) return null

  return window.sessionStorage.getItem(key) ?? window.localStorage.getItem(key)
}

const remove = (key: string) => {
  window.sessionStorage.removeItem(key)
  window.localStorage.removeItem(key)
}

export const getToken = () => read(TOKEN_KEY)

export const isDemoSession = () => read(DEMO_KEY) === 'true'

export const getStoredUser = (): AuthUser | null => {
  const raw = read(USER_KEY)
  if (!raw) return null

  try {
    return JSON.parse(raw) as AuthUser
  } catch {
    return null
  }
}

/** Con `remember` la sesión sobrevive al cierre del navegador; sin él, dura lo que la pestaña. */
export const startSession = (token: string, { remember, demo = false }: { remember: boolean; demo?: boolean }) => {
  clearSession()
  const storage = remember ? window.localStorage : window.sessionStorage
  storage.setItem(TOKEN_KEY, token)
  if (demo) storage.setItem(DEMO_KEY, 'true')
}

export const storeUser = (user: AuthUser) => {
  const storage = window.sessionStorage.getItem(TOKEN_KEY) ? window.sessionStorage : window.localStorage
  storage.setItem(USER_KEY, JSON.stringify(user))
}

export const clearSession = () => {
  if (!isBrowser()) return
  ;[TOKEN_KEY, USER_KEY, DEMO_KEY].forEach(remove)
}
