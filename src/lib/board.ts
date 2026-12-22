import type { BoardColumn, BoardDetail, Task, TasksByColumn } from 'src/types'

/**
 * Lógica pura del tablero. No conoce React ni la API, así que se puede probar en aislamiento.
 */

export type TaskMove = { id: number; boardColumnId: number; position: number }

const byPosition = <T extends { id: number; position: number }>(a: T, b: T) => a.position - b.position || a.id - b.id

export const sortByPosition = <T extends { id: number; position: number }>(items: T[]) => [...items].sort(byPosition)

export const findTask = (tasks: TasksByColumn, taskId: number): Task | undefined =>
  Object.values(tasks)
    .flat()
    .find(task => task.id === taskId)

export const findColumnId = (tasks: TasksByColumn, taskId: number): number | null => {
  const entry = Object.entries(tasks).find(([, items]) => items.some(task => task.id === taskId))

  return entry ? Number(entry[0]) : null
}

/** Mueve una tarea a `index` dentro de `toColumnId`. El índice se cuenta sin la tarea movida. */
export const moveTask = (tasks: TasksByColumn, taskId: number, toColumnId: number, index: number): TasksByColumn => {
  const fromColumnId = findColumnId(tasks, taskId)
  const task = findTask(tasks, taskId)
  if (fromColumnId === null || !task) return tasks

  const source = tasks[fromColumnId].filter(item => item.id !== taskId)
  const target = fromColumnId === toColumnId ? source : [...(tasks[toColumnId] ?? [])]
  const safeIndex = Math.max(0, Math.min(index, target.length))

  target.splice(safeIndex, 0, { ...task, boardColumnId: toColumnId })

  return { ...tasks, [fromColumnId]: source, [toColumnId]: target }
}

/** Hace que `position` coincida con el lugar que ocupa cada tarea en su columna. */
export const reindexTasks = (tasks: TasksByColumn): TasksByColumn =>
  Object.fromEntries(
    Object.entries(tasks).map(([columnId, items]) => [
      columnId,
      items.map((task, position) => (task.position === position ? task : { ...task, position }))
    ])
  )

/** Lugar final de la tarea, o `null` si quedó donde estaba. La API reacomoda al resto de la columna. */
export const getTaskMove = (previous: TasksByColumn, next: TasksByColumn, taskId: number): TaskMove | null => {
  const locate = (tasks: TasksByColumn) => {
    const boardColumnId = findColumnId(tasks, taskId)

    return boardColumnId === null
      ? null
      : { id: taskId, boardColumnId, position: tasks[boardColumnId].findIndex(({ id }) => id === taskId) }
  }
  const from = locate(previous)
  const to = locate(next)

  return from?.boardColumnId === to?.boardColumnId && from?.position === to?.position ? null : to
}

export const reorderColumns = (columns: BoardColumn[], activeId: number, overId: number): BoardColumn[] => {
  const from = columns.findIndex(column => column.id === activeId)
  const to = columns.findIndex(column => column.id === overId)
  if (from === -1 || to === -1 || from === to) return columns

  const next = [...columns]
  const [moved] = next.splice(from, 1)
  next.splice(to, 0, moved)

  return next.map((column, position) => ({ ...column, position }))
}

export type TaskFilters = { search: string; assigneeId: number | 'unassigned' | null }

export const hasActiveFilters = ({ search, assigneeId }: TaskFilters) => search.trim() !== '' || assigneeId !== null

export const filterTasks = (tasks: TasksByColumn, { search, assigneeId }: TaskFilters): TasksByColumn => {
  const term = search.trim().toLowerCase()

  const matches = (task: Task) => {
    if (assigneeId === 'unassigned' && task.assignedUserId) return false
    if (typeof assigneeId === 'number' && task.assignedUserId !== assigneeId) return false

    return !term || `${task.name} ${task.description ?? ''}`.toLowerCase().includes(term)
  }

  return Object.fromEntries(Object.entries(tasks).map(([columnId, items]) => [columnId, items.filter(matches)]))
}

export type BoardProgress = { total: number; done: number; percentage: number }

/** Se considera terminada toda tarea que llegó a la última columna del tablero. */
export const getBoardProgress = ({ columns, tasks }: Pick<BoardDetail, 'columns' | 'tasks'>): BoardProgress => {
  const total = Object.values(tasks).flat().length
  const lastColumn = columns.length > 1 ? columns[columns.length - 1] : undefined
  const done = lastColumn ? (tasks[lastColumn.id]?.length ?? 0) : 0

  return { total, done, percentage: total ? Math.round((done / total) * 100) : 0 }
}

/** Posición para agregar al final. No usa `length` porque al borrar elementos quedan huecos. */
export const getNextPosition = (items: { position?: number }[]) =>
  items.reduce((max, { position }, index) => Math.max(max, position ?? index), -1) + 1
