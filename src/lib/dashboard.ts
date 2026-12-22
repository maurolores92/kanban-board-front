import type { BoardDetail, Task } from 'src/types'
import { getBoardProgress } from './board'

export type AssignedTask = { task: Task; boardId: number; boardName: string; columnName: string }

/** Resume el trabajo de varios tableros. `mine` son las tareas sin terminar de `userId`. */
export const getWorkSummary = (details: BoardDetail[], userId?: number) => {
  const tasks = details.flatMap(detail => Object.values(detail.tasks).flat())
  const done = details.reduce((sum, detail) => sum + getBoardProgress(detail).done, 0)

  const mine = details.flatMap(({ board, columns, tasks: byColumn }): AssignedTask[] => {
    const openColumns = columns.length > 1 ? columns.slice(0, -1) : columns

    return openColumns.flatMap(column =>
      (byColumn[column.id] ?? [])
        .filter(task => userId !== undefined && task.assignedUserId === userId)
        .map(task => ({ task, boardId: board.id, boardName: board.name, columnName: column.name }))
    )
  })

  return {
    total: tasks.length,
    done,
    pending: tasks.length - done,
    unassigned: tasks.filter(task => !task.assignedUserId).length,
    mine
  }
}
