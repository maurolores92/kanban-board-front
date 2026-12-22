import axios, { AxiosError } from 'axios'
import { API_URL, HAS_BACKEND } from 'src/configs/env'
import { clearSession, getToken, isDemoSession, SESSION_EXPIRED_EVENT } from 'src/lib/session'

const client = axios.create({ baseURL: API_URL || undefined, timeout: 30_000 })

client.interceptors.request.use(async config => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`

  if (isDemoSession()) {
    // Se descarga solo si alguien entra a la demo.
    const { demoAdapter } = await import('src/demo/adapter')
    config.adapter = demoAdapter
  } else if (!HAS_BACKEND) {
    throw new AxiosError('Falta configurar NEXT_PUBLIC_API_URL', AxiosError.ERR_BAD_OPTION, config)
  }

  return config
})

client.interceptors.response.use(undefined, (error: AxiosError) => {
  // Un 401 con sesión iniciada significa token vencido; sin sesión es solo un login fallido.
  if (error.response?.status === 401 && getToken()) {
    clearSession()
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
  }

  return Promise.reject(error)
})

export const http = {
  get: async <T>(url: string, params?: Record<string, unknown>) => (await client.get<T>(url, { params })).data,
  post: async <T>(url: string, body?: unknown) => (await client.post<T>(url, body)).data,
  put: async <T>(url: string, body?: unknown) => (await client.put<T>(url, body)).data,
  remove: async (url: string) => {
    await client.delete(url)
  }
}

/** Mensaje de la API si vino uno legible; si no, el texto de respaldo. */
export const getErrorMessage = (error: unknown, fallback: string): string => {
  if (!axios.isAxiosError<{ message?: string | string[] }>(error)) return fallback
  const message = error.response?.data?.message

  return (Array.isArray(message) ? message[0] : message) || fallback
}

export const isNotFound = (error: unknown) => axios.isAxiosError(error) && error.response?.status === 404
