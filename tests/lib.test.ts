import { formatRelative, formatDay, isOverdue, toDay } from 'src/lib/dates'
import { filterMentionCandidates, getMentionedUserIds, getMentionQuery, insertMention } from 'src/lib/mentions'
import { getHomeRoute, getSafeReturnUrl } from 'src/lib/navigation'
import { slugify } from 'src/lib/slug'
import { getNavItems } from 'src/navigation/vertical'
import { describe, expect, it } from 'vitest'

const users = [
  { id: 1, name: 'Ana', email: 'ana@test.dev' },
  { id: 2, name: 'Ana', lastName: 'Gómez', email: 'gomez@test.dev' },
  { id: 3, name: 'José', lastName: 'Ñúñez', email: 'jose@test.dev' }
]

describe('menciones', () => {
  it('detecta la mención con acentos', () => {
    expect(getMentionQuery('hola @José', 10)).toEqual({ query: 'José', start: 5 })
  })

  it('no confunde un email con una mención', () => {
    expect(getMentionQuery('ana@test', 8)).toBeNull()
  })

  it('busca sin importar los acentos', () => {
    expect(filterMentionCandidates(users, 'nunez').map(({ id }) => id)).toEqual([3])
  })

  it('inserta la mención y conserva el resto del texto', () => {
    const mention = getMentionQuery('hola @jo, ¿qué tal?', 8)!

    expect(insertMention('hola @jo, ¿qué tal?', 8, mention, users[2])).toEqual({
      text: 'hola @José Ñúñez , ¿qué tal?',
      cursor: 17
    })
  })

  it('distingue nombres que empiezan igual', () => {
    expect(getMentionedUserIds('@Ana Gómez mirá esto', users)).toEqual([2])
    expect(getMentionedUserIds('@Ana y @Ana Gómez', users).sort()).toEqual([1, 2])
  })
})

describe('getSafeReturnUrl', () => {
  it('acepta rutas internas', () => {
    expect(getSafeReturnUrl('/kanban/boards/1?taskId=2')).toBe('/kanban/boards/1?taskId=2')
  })

  it.each(['https://sitio.malo', '//sitio.malo', '/\\sitio.malo', 'javascript:alert(1)', '/', undefined, ['/kanban']])(
    'rechaza %s',
    url => {
      expect(getSafeReturnUrl(url)).toBeNull()
    }
  )
})

describe('permisos', () => {
  it('lleva a la primera página disponible', () => {
    expect(getHomeRoute([{ slug: 'view-roles' }, { slug: 'view-boards' }])).toBe('/kanban')
  })

  it('oculta un grupo del menú sin páginas visibles', () => {
    const granted = new Set(['view-boards', 'view-settings'])

    expect(getNavItems(permission => granted.has(permission))).toHaveLength(1)
  })
})

describe('slugify', () => {
  it('convierte acentos y símbolos', () => {
    expect(slugify('  Diseño & Gráfica ')).toBe('diseno-grafica')
  })
})

describe('formatRelative', () => {
  const now = Date.parse('2026-01-10T12:00:00Z')

  it('usa la unidad más cercana', () => {
    expect(formatRelative('2026-01-10T11:59:40Z', now)).toBe('recién')
    expect(formatRelative('2026-01-10T10:00:00Z', now)).toBe('hace 2 horas')
    expect(formatRelative('2026-01-09T12:00:00Z', now)).toBe('ayer')
  })
})

describe('vencimientos', () => {
  it('muestra el día indicado, sin correrse por la zona horaria', () => {
    expect(formatDay('2026-03-01')).toBe('1 mar')
    expect(toDay(new Date(2026, 2, 1, 23, 59))).toBe('2026-03-01')
  })

  it('vence recién al día siguiente', () => {
    const now = new Date(2026, 2, 1, 23, 59)

    expect(isOverdue('2026-03-01', now)).toBe(false)
    expect(isOverdue('2026-02-28', now)).toBe(true)
  })
})
