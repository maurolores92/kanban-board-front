import {
  filterTasks,
  getBoardProgress,
  getNextPosition,
  getTaskMove,
  moveTask,
  reindexTasks,
  reorderColumns
} from 'src/lib/board'
import type { Task, TasksByColumn } from 'src/types'
import { describe, expect, it } from 'vitest'

const task = (id: number, boardColumnId: number, position: number, extra: Partial<Task> = {}): Task => ({
  id,
  name: `Tarea ${id}`,
  boardColumnId,
  position,
  ...extra
})

const createTasks = (): TasksByColumn => ({
  1: [task(1, 1, 0), task(2, 1, 1), task(3, 1, 2)],
  2: [task(4, 2, 0)],
  3: []
})

const ids = (tasks: TasksByColumn, columnId: number) => tasks[columnId].map(({ id }) => id)

describe('moveTask', () => {
  it('reordena dentro de la misma columna', () => {
    expect(ids(moveTask(createTasks(), 1, 1, 2), 1)).toEqual([2, 3, 1])
  })

  it('mueve a otra columna y actualiza la columna de la tarea', () => {
    const next = moveTask(createTasks(), 1, 2, 0)

    expect(ids(next, 1)).toEqual([2, 3])
    expect(ids(next, 2)).toEqual([1, 4])
    expect(next[2][0].boardColumnId).toBe(2)
  })

  it('mueve a una columna vacía aunque el índice se pase', () => {
    expect(ids(moveTask(createTasks(), 2, 3, 99), 3)).toEqual([2])
  })

  it('no modifica el estado original', () => {
    const tasks = createTasks()
    moveTask(tasks, 1, 2, 0)

    expect(tasks).toEqual(createTasks())
  })

  it('ignora una tarea inexistente', () => {
    const tasks = createTasks()

    expect(moveTask(tasks, 99, 2, 0)).toBe(tasks)
  })
})

describe('getTaskMove', () => {
  it('indica la columna y el lugar finales', () => {
    const before = createTasks()

    expect(getTaskMove(before, moveTask(before, 1, 2, 1), 1)).toEqual({ id: 1, boardColumnId: 2, position: 1 })
  })

  it('no devuelve nada si la tarea vuelve a su lugar', () => {
    const before = createTasks()

    expect(getTaskMove(before, moveTask(moveTask(before, 1, 2, 0), 1, 1, 0), 1)).toBeNull()
  })
})

describe('reindexTasks', () => {
  it('no deja posiciones repetidas', () => {
    const next = reindexTasks(moveTask(createTasks(), 3, 1, 0))

    expect(next[1].map(({ position }) => position)).toEqual([0, 1, 2])
  })
})

describe('reorderColumns', () => {
  const columns = [1, 2, 3].map((id, position) => ({ id, name: `Columna ${id}`, position }))

  it('mueve la columna y renumera', () => {
    expect(reorderColumns(columns, 1, 3).map(({ id, position }) => [id, position])).toEqual([
      [2, 0],
      [3, 1],
      [1, 2]
    ])
  })

  it('devuelve la misma referencia si no hay cambios', () => {
    expect(reorderColumns(columns, 1, 1)).toBe(columns)
    expect(reorderColumns(columns, 1, 99)).toBe(columns)
  })
})

describe('filterTasks', () => {
  const tasks = { 1: [task(1, 1, 0, { description: 'Integrar PAGOS', assignedUserId: 7 }), task(2, 1, 1)] }

  it('busca en título y descripción', () => {
    expect(ids(filterTasks(tasks, { search: ' pagos ', assigneeId: null }), 1)).toEqual([1])
  })

  it('filtra por persona y por sin asignar', () => {
    expect(ids(filterTasks(tasks, { search: '', assigneeId: 7 }), 1)).toEqual([1])
    expect(ids(filterTasks(tasks, { search: '', assigneeId: 'unassigned' }), 1)).toEqual([2])
  })
})

describe('getBoardProgress', () => {
  it('cuenta como terminadas las de la última columna', () => {
    const columns = [1, 2].map((id, position) => ({ id, name: '', position }))
    const tasks = { 1: [task(1, 1, 0), task(2, 1, 1), task(3, 1, 2)], 2: [task(4, 2, 0)] }

    expect(getBoardProgress({ columns, tasks })).toEqual({ total: 4, done: 1, percentage: 25 })
  })

  it('no divide por cero en un tablero vacío', () => {
    expect(getBoardProgress({ columns: [], tasks: {} }).percentage).toBe(0)
  })
})

describe('getNextPosition', () => {
  it('no repite posiciones cuando hubo eliminaciones', () => {
    expect(getNextPosition([{ position: 0 }, { position: 5 }])).toBe(6)
    expect(getNextPosition([])).toBe(0)
  })
})
