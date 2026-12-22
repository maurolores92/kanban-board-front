import type { User } from 'src/types'
import { getFullName } from './people'

export type MentionQuery = { query: string; start: number }

/** Devuelve la mención que se está escribiendo justo antes del cursor, si la hay. */
export const getMentionQuery = (text: string, cursor: number): MentionQuery | null => {
  const match = text.slice(0, cursor).match(/(?:^|\s)@([\p{L}\p{M}\p{N}._-]*)$/u)
  if (!match) return null

  return { query: match[1], start: cursor - match[1].length - 1 }
}

const normalize = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** Busca ignorando mayúsculas y acentos: `@jose` encuentra a "José". */
export const filterMentionCandidates = (users: User[], query: string) =>
  users.filter(user => normalize(getFullName(user)).includes(normalize(query)))

export const insertMention = (text: string, cursor: number, { start }: MentionQuery, user: User) => {
  const mention = `@${getFullName(user)} `

  return { text: text.slice(0, start) + mention + text.slice(cursor), cursor: start + mention.length }
}

/** Ids mencionados en el texto final. Prioriza nombres largos: "@Ana Gómez" no menciona también a "Ana". */
export const getMentionedUserIds = (text: string, users: User[]): number[] => {
  let remaining = text.toLowerCase()

  return [...users]
    .sort((a, b) => getFullName(b).length - getFullName(a).length)
    .filter(user => {
      const mention = `@${getFullName(user).toLowerCase()}`
      if (!remaining.includes(mention)) return false
      remaining = remaining.replaceAll(mention, ' ')

      return true
    })
    .map(user => user.id)
}
