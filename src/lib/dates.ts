const dateFormat = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short', year: 'numeric' })
const relativeFormat = new Intl.RelativeTimeFormat('es-AR', { numeric: 'auto' })

const UNITS: [unit: Intl.RelativeTimeFormatUnit, seconds: number][] = [
  ['day', 86_400],
  ['hour', 3_600],
  ['minute', 60]
]

const shortFormat = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short' })

export const formatDate = (date: string) => dateFormat.format(new Date(date))

/** Fecha local con formato AAAA-MM-DD, el mismo que usan los vencimientos. */
export const toDay = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(part => String(part).padStart(2, '0')).join('-')

/** "28 feb". Se agrega la hora para que no se interprete como UTC y muestre el día anterior. */
export const formatDay = (day: string) => shortFormat.format(new Date(`${day}T00:00`))

export const isOverdue = (day: string, now = new Date()) => day < toDay(now)

/** "hace 2 horas", "ayer". Después de una semana muestra la fecha. */
export const formatRelative = (date: string, now = Date.now()) => {
  const seconds = Math.round((new Date(date).getTime() - now) / 1000)
  if (Math.abs(seconds) > 7 * 86_400) return formatDate(date)

  const match = UNITS.find(([, size]) => Math.abs(seconds) >= size)

  return match ? relativeFormat.format(Math.round(seconds / match[1]), match[0]) : 'recién'
}
