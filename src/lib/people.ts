type Person = { name: string; lastName?: string | null }

export const getFullName = ({ name, lastName }: Person) => `${name} ${lastName ?? ''}`.trim()

export const getInitials = (person: Person) =>
  getFullName(person)
    .split(/\s+/)
    .slice(0, 2)
    .map(word => word.charAt(0).toUpperCase())
    .join('')

const AVATAR_COLORS = ['#7367F0', '#1E9E5A', '#C2410C', '#0E7490', '#BE185D', '#4D7C0F', '#6D28D9', '#B45309']

/** Color estable por usuario, para reconocerlo de un vistazo en todo el tablero. */
export const getAvatarColor = (id: number) => AVATAR_COLORS[Math.abs(id) % AVATAR_COLORS.length]
