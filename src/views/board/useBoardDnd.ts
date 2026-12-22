import type { DragEndEvent, DragOverEvent, DragStartEvent } from '@dnd-kit/core'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { findColumnId, getTaskMove, moveTask, reindexTasks, reorderColumns } from 'src/lib/board'
import { boardDetailQuery } from 'src/queries/kanban'
import { getErrorMessage } from 'src/services/http'
import { columnsApi, tasksApi } from 'src/services/kanban'
import type { BoardDetail, TasksByColumn } from 'src/types'
import { getColumnIdOf, parseDndId, type DragItem } from './dnd'

/**
 * Durante el arrastre los cambios viven en un borrador local. Al soltar se muestran como definitivos
 * y se guardan; si la API falla, el tablero vuelve a como estaba.
 */
export const useBoardDnd = (boardId: number, detail: BoardDetail) => {
  const queryClient = useQueryClient()
  const { queryKey } = boardDetailQuery(boardId)
  const [active, setActive] = useState<DragItem | null>(null)
  const [draft, setDraft] = useState<TasksByColumn | null>(null)
  const tasks = draft ?? detail.tasks

  const mutationKey = ['board', boardId, 'order']
  const save = useMutation({
    mutationKey,
    // En serie: dos movimientos rápidos llegan a la API en el orden en que se hicieron.
    scope: { id: `board-${boardId}` },
    mutationFn: (request: () => Promise<void>) => request(),
    onError: error => {
      toast.error(getErrorMessage(error, 'No se pudo guardar el cambio. Volvimos al estado anterior.'))
    },
    // Al terminar el último guardado se trae lo que otras personas hayan cambiado mientras tanto.
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey }) === 1) void queryClient.invalidateQueries({ queryKey })
    }
  })

  const commit = (next: BoardDetail, request: () => Promise<void>) => {
    // Una recarga en curso traería datos anteriores al movimiento.
    void queryClient.cancelQueries({ queryKey })
    queryClient.setQueryData(queryKey, next)
    save.mutate(request, { onError: () => queryClient.setQueryData(queryKey, detail) })
  }

  const reset = () => {
    setActive(null)
    setDraft(null)
  }

  const onDragStart = ({ active: { id } }: DragStartEvent) => {
    setActive(parseDndId(id))
    setDraft(detail.tasks)
  }

  const onDragOver = ({ active: { id, rect }, over }: DragOverEvent) => {
    const item = parseDndId(id)
    if (item.type !== 'task' || !over) return

    setDraft(current => {
      if (!current) return current
      const toColumnId = getColumnIdOf(over)
      if (findColumnId(current, item.id) === toColumnId) return current

      const target = parseDndId(over.id)
      const column = current[toColumnId] ?? []
      const overIndex = target.type === 'task' ? column.findIndex(task => task.id === target.id) : -1
      const top = rect.current.translated?.top ?? 0
      const isBelow = top > over.rect.top + over.rect.height / 2

      return moveTask(current, item.id, toColumnId, overIndex === -1 ? column.length : overIndex + (isBelow ? 1 : 0))
    })
  }

  const onDragEnd = ({ active: { id }, over }: DragEndEvent) => {
    const item = parseDndId(id)
    reset()
    if (!over) return
    const target = parseDndId(over.id)

    if (item.type === 'column') {
      const columns = reorderColumns(detail.columns, item.id, target.id)
      if (columns !== detail.columns) commit({ ...detail, columns }, () => columnsApi.reorder(columns))

      return
    }

    const columnId = getColumnIdOf(over)
    const index = target.type === 'task' ? (tasks[columnId] ?? []).findIndex(task => task.id === target.id) : -1
    const next = index === -1 ? tasks : moveTask(tasks, item.id, columnId, index)
    const move = getTaskMove(detail.tasks, next, item.id)
    if (move) commit({ ...detail, tasks: reindexTasks(next) }, () => tasksApi.move(move))
  }

  return { active, tasks, handlers: { onDragStart, onDragOver, onDragEnd, onDragCancel: reset } }
}
