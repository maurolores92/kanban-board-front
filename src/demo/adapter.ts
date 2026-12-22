import { AxiosError, type AxiosAdapter, type AxiosResponse } from 'axios'
import { loadDatabase, saveDatabase } from './database'
import { DemoHttpError, handleDemoRequest } from './router'

const LATENCY_MS = 180

/** Adaptador de axios que responde desde el navegador. El resto de la app no sabe que está en modo demo. */
export const demoAdapter: AxiosAdapter = async config => {
  const respond = (status: number, data: unknown): AxiosResponse => ({
    data,
    status,
    statusText: '',
    headers: {},
    config
  })

  await new Promise(resolve => setTimeout(resolve, LATENCY_MS))

  try {
    const database = loadDatabase()
    const result = handleDemoRequest(database, {
      method: config.method ?? 'get',
      path: config.url ?? '',
      params: config.params,
      body: typeof config.data === 'string' ? JSON.parse(config.data) : config.data
    })
    if (config.method !== 'get') saveDatabase(database)

    // Copia, para que la interfaz no comparta referencias con la "base de datos".
    return respond(200, structuredClone(result) ?? null)
  } catch (error) {
    if (!(error instanceof DemoHttpError)) throw error

    throw new AxiosError(error.message, AxiosError.ERR_BAD_REQUEST, config, null, respond(error.status, error))
  }
}
