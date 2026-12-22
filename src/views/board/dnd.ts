import {
  closestCenter,
  KeyboardCode,
  type Active,
  type ClientRect,
  type CollisionDetection,
  type DroppableContainer,
  type KeyboardCoordinateGetter,
  type Over,
  type UniqueIdentifier
} from '@dnd-kit/core'

/** Tareas y columnas pueden compartir id numérico, así que en el drag & drop llevan prefijo. */
export const toTaskDndId = (id: number) => `task-${id}`
export const toColumnDndId = (id: number) => `column-${id}`

export type DragItem = { type: 'task' | 'column'; id: number }

export const parseDndId = (dndId: UniqueIdentifier): DragItem => {
  const [type, id] = String(dndId).split('-')

  return { type: type as DragItem['type'], id: Number(id) }
}

type TaskData = { columnId: number }

export const getColumnIdOf = ({ id, data }: Pick<Active | Over | DroppableContainer, 'id' | 'data'>): number => {
  const item = parseDndId(id)

  return item.type === 'column' ? item.id : (data.current as TaskData).columnId
}

const isColumn = ({ id }: DroppableContainer) => parseDndId(id).type === 'column'

const getHorizontalDistance = (x: number, { left, right }: ClientRect) => Math.max(left - x, 0, x - right)

/**
 * Las columnas solo chocan con columnas. Para una tarea, primero se elige la columna que está bajo el puntero
 * y recién después la tarea más cercana dentro de ella: así una columna vacía o alta nunca "roba" el destino.
 */
export const boardCollisionDetection: CollisionDetection = args => {
  const columns = args.droppableContainers.filter(isColumn)
  if (parseDndId(args.active.id).type === 'column') return closestCenter({ ...args, droppableContainers: columns })

  const { collisionRect, droppableRects, pointerCoordinates } = args
  const x = pointerCoordinates?.x ?? collisionRect.left + collisionRect.width / 2
  const [column] = columns
    .filter(({ id }) => droppableRects.has(id))
    .sort(
      (a, b) =>
        getHorizontalDistance(x, droppableRects.get(a.id)!) - getHorizontalDistance(x, droppableRects.get(b.id)!)
    )
  if (!column) return []

  const columnId = parseDndId(column.id).id
  const tasks = args.droppableContainers.filter(
    container => !isColumn(container) && getColumnIdOf(container) === columnId
  )

  return tasks.length ? closestCenter({ ...args, droppableContainers: tasks }) : [{ id: column.id }]
}

/** Flechas arriba/abajo recorren la columna; izquierda/derecha pasan a la columna vecina. */
export const boardKeyboardCoordinates: KeyboardCoordinateGetter = (event, { context }) => {
  const { active, collisionRect, droppableContainers, droppableRects, over } = context
  if (!active || !collisionRect) return

  const containers = droppableContainers.getEnabled()
  const columns = containers
    .filter(isColumn)
    .flatMap(({ id }) => droppableRects.get(id) ?? [])
    .sort((a, b) => a.left - b.left)

  const center = collisionRect.left + collisionRect.width / 2
  const current = columns.findIndex(({ left, right }) => center >= left && center <= right)
  const step = { [KeyboardCode.Left]: -1, [KeyboardCode.Right]: 1 }[event.code]

  if (step) {
    event.preventDefault()
    const target = columns[current + step]
    if (!target) return
    const offset = collisionRect.left - (columns[current]?.left ?? collisionRect.left)

    return { x: target.left + offset, y: collisionRect.top }
  }

  const direction = { [KeyboardCode.Up]: -1, [KeyboardCode.Down]: 1 }[event.code]
  if (!direction || parseDndId(active.id).type === 'column') return
  event.preventDefault()

  const columnId = over ? getColumnIdOf(over) : null
  const rects = containers
    .filter(container => !isColumn(container) && getColumnIdOf(container) === columnId)
    .flatMap(({ id }) => droppableRects.get(id) ?? [])
    .filter(({ top }) => (top - collisionRect.top) * direction > 1)
    .sort((a, b) => (a.top - b.top) * direction)

  return rects[0] && { x: rects[0].left, y: rects[0].top }
}
