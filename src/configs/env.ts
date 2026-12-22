/**
 * Única puerta de entrada a las variables de entorno.
 * Todo lo que empieza con NEXT_PUBLIC_ viaja al navegador: nunca poner secretos acá.
 */
const stripTrailingSlash = (url: string) => url.replace(/\/+$/, '')

export const API_URL = stripTrailingSlash(process.env.NEXT_PUBLIC_API_URL ?? '')

/** Sin backend configurado, la aplicación funciona solo en modo demo. */
export const HAS_BACKEND = API_URL.length > 0

/** El gateway de Socket.IO vive en la raíz del backend, fuera del prefijo `/api`. */
export const SOCKET_URL = API_URL.replace(/\/api$/, '')
