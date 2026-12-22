import { handleDemoRequest } from 'src/demo/router'
import { createSeed, DEMO_USER_ID } from 'src/demo/seed'
import type { AuthUser, BoardColumn, Task, TaskComment } from 'src/types'
import { describe, expect, it } from 'vitest'

const createApi = () => {
  const db = createSeed(Date.parse('2026-01-10T12:00:00Z'))

  return <T>(method: string, path: string, body?: Record<string, unknown>, params?: Record<string, unknown>) =>
    handleDemoRequest(db, { method, path, body, params }) as T
}

type Board = { columns: (BoardColumn & { tasks: Task[] })[] }

describe('API de la demo', () => {
  it('entrega al invitado todos los permisos', () => {
    const user = createApi()<AuthUser>('get', '/auth/me')

    expect(user.id).toBe(DEMO_USER_ID)
    expect(user.permissions.map(({ slug }) => slug)).toContain('move-tasks')
  })

  it('crea y mueve una tarea entre columnas, y renumera las dos', () => {
    const api = createApi()
    const [from, to] = api<Board>('get', '/boards/1').columns
    const { id } = from.tasks[0]
    api('put', `/tasks/${id}/move`, { boardColumnId: to.id, position: 1 })

    const [nextFrom, nextTo] = api<Board>('get', '/boards/1').columns
    expect(nextTo.tasks[1].id).toBe(id)
    expect(nextFrom.tasks.map(({ position }) => position)).toEqual(from.tasks.slice(1).map((_task, index) => index))
    expect(nextTo.tasks.map(({ position }) => position)).toEqual([...to.tasks, null].map((_task, index) => index))
  })

  it('elimina las columnas y tareas del tablero borrado', () => {
    const api = createApi()
    const [column] = api<Board>('get', '/boards/1').columns
    api('delete', '/boards/1')

    expect(() => api('put', `/tasks/${column.tasks[0].id}`, { name: 'X' })).toThrow('No encontrado')
    expect(() => api('get', '/boards/1')).toThrow('No encontrado')
  })

  it('anida las respuestas y oculta el texto de un comentario eliminado', () => {
    const api = createApi()
    const [task] = api<Board>('get', '/boards/1').columns[0].tasks
    const { id } = api<TaskComment>('post', `/tasks/${task.id}/comments`, { content: 'Hola' })
    api('post', `/comments/${id}/replies`, { content: 'Respuesta' })
    api('delete', `/comments/${id}`)

    const [comment] = api<TaskComment[]>('get', `/tasks/${task.id}/comments`)
    expect(comment.content).toBe('Comentario eliminado')
    expect(comment.replies[0].content).toBe('Respuesta')
  })

  it('filtra las notificaciones sin leer', () => {
    const api = createApi()
    api('put', '/notifications/me/read-all')

    expect(api('get', '/notifications/me', undefined, { status: 'unread' })).toEqual([])
    expect(api('get', '/notifications/me', undefined, { status: 'all' })).toHaveLength(3)
  })

  it('avisa si falta implementar una ruta', () => {
    expect(() => createApi()('get', '/inexistente')).toThrow('La demo no implementa')
  })
})
