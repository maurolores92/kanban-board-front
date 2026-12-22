import { DndContext, DragOverlay, type Announcements } from '@dnd-kit/core'
import { horizontalListSortingStrategy, SortableContext } from '@dnd-kit/sortable'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import LinearProgress from '@mui/material/LinearProgress'
import MuiLink from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useMemo, useState } from 'react'
import Icon from 'src/@core/components/icon'
import Can from 'src/components/Can'
import EmptyState from 'src/components/EmptyState'
import PageHeader from 'src/components/PageHeader'
import { useDragSensors } from 'src/hooks/useDragSensors'
import { usePermission } from 'src/hooks/usePermission'
import { filterTasks, findTask, getBoardProgress, hasActiveFilters, type TaskFilters } from 'src/lib/board'
import { usersQuery } from 'src/queries/kanban'
import type { BoardDetail } from 'src/types'
import BoardDialogs, { type BoardDialog } from './BoardDialogs'
import BoardFilters from './BoardFilters'
import { boardCollisionDetection, boardKeyboardCoordinates, parseDndId, toColumnDndId } from './dnd'
import SortableColumn from './SortableColumn'
import TaskCard from './TaskCard'
import TaskDrawer from './TaskDrawer'
import { useBoardDnd } from './useBoardDnd'

const NO_FILTERS: TaskFilters = { search: '', assigneeId: null }

const BoardContent = ({ detail }: { detail: BoardDetail }) => {
  const { board, columns } = detail
  const router = useRouter()
  const can = usePermission()
  const sensors = useDragSensors(boardKeyboardCoordinates)
  const [dialog, setDialog] = useState<BoardDialog | null>(null)
  const [filters, setFilters] = useState(NO_FILTERS)
  const { data: users = [] } = useQuery(usersQuery())
  const { active, tasks, handlers } = useBoardDnd(board.id, detail)

  const filtering = hasActiveFilters(filters)
  const visibleTasks = useMemo(() => (filtering ? filterTasks(tasks, filters) : tasks), [filtering, tasks, filters])
  const progress = getBoardProgress({ columns, tasks })
  const columnIds = useMemo(() => columns.map(({ id }) => toColumnDndId(id)), [columns])

  // La tarea abierta vive en la URL, así se puede compartir y abrir desde una notificación.
  const openTask = findTask(detail.tasks, Number(router.query.taskId))
  const setOpenTask = (taskId?: number) =>
    router.push({ pathname: router.pathname, query: { id: board.id, ...(taskId ? { taskId } : {}) } }, undefined, {
      shallow: true,
      scroll: false
    })

  const activeTask = active?.type === 'task' ? findTask(tasks, active.id) : undefined
  const activeColumn = active?.type === 'column' ? columns.find(({ id }) => id === active.id) : undefined

  const describe = (dndId: string | number) => {
    const { type, id } = parseDndId(dndId)

    return type === 'task'
      ? `la tarea ${findTask(tasks, id)?.name}`
      : `la columna ${columns.find(column => column.id === id)?.name}`
  }
  const announcements: Announcements = {
    onDragStart: ({ active: item }) => `Levantaste ${describe(item.id)}.`,
    onDragOver: ({ active: item, over }) =>
      over && over.id !== item.id ? `${describe(item.id)} está sobre ${describe(over.id)}.` : undefined,
    onDragEnd: ({ active: item }) => `Soltaste ${describe(item.id)}.`,
    onDragCancel: ({ active: item }) => `Cancelaste el movimiento de ${describe(item.id)}.`
  }

  return (
    <>
      <MuiLink
        component={Link}
        href='/kanban'
        variant='body2'
        sx={{ mb: 2, display: 'inline-flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}
      >
        <Icon icon='tabler:arrow-left' fontSize='1rem' />
        Tableros
      </MuiLink>
      <PageHeader
        title={board.name}
        subtitle={
          <Box component='span' sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <LinearProgress
              variant='determinate'
              color='success'
              value={progress.percentage}
              aria-label='Avance del tablero'
              sx={{ display: 'block', width: 140, height: 6, borderRadius: 3 }}
            />
            <Typography component='span' variant='body2'>
              {progress.done} de {progress.total} terminadas
            </Typography>
          </Box>
        }
        actions={
          <Can permission='create-columns'>
            <Button
              variant='tonal'
              startIcon={<Icon icon='tabler:sparkles' />}
              onClick={() => setDialog({ type: 'suggest-columns' })}
            >
              Columnas con IA
            </Button>
            <Button
              variant='contained'
              startIcon={<Icon icon='tabler:plus' />}
              onClick={() => setDialog({ type: 'create-column' })}
            >
              Nueva columna
            </Button>
          </Can>
        }
      />

      {columns.length ? (
        <>
          <BoardFilters filters={filters} users={users} onChange={setFilters} onClear={() => setFilters(NO_FILTERS)} />
          <DndContext
            id={`board-${board.id}`}
            sensors={sensors}
            collisionDetection={boardCollisionDetection}
            accessibility={{
              announcements,
              screenReaderInstructions: {
                draggable:
                  'Presioná espacio para levantar, las flechas para mover, espacio para soltar y escape para cancelar.'
              }
            }}
            {...handlers}
          >
            <SortableContext
              items={columnIds}
              strategy={horizontalListSortingStrategy}
              disabled={{ draggable: !can('reorder-columns') }}
            >
              <Box sx={{ mx: -2, px: 2, pb: 4, display: 'flex', gap: 4, alignItems: 'flex-start', overflowX: 'auto' }}>
                {columns.map((column, index) => (
                  <SortableColumn
                    key={column.id}
                    column={column}
                    tasks={visibleTasks[column.id] ?? []}
                    total={tasks[column.id]?.length ?? 0}
                    done={index > 0 && index === columns.length - 1}
                    dragDisabled={filtering || !can('move-tasks')}
                    onOpenTask={task => setOpenTask(task.id)}
                    onDialog={setDialog}
                  />
                ))}
              </Box>
            </SortableContext>
            <DragOverlay>
              {activeTask && <TaskCard task={activeTask} overlay />}
              {activeColumn && (
                <Box sx={{ p: 4, borderRadius: 1, bgcolor: 'background.paper', boxShadow: 8, cursor: 'grabbing' }}>
                  <Typography sx={{ fontWeight: 600 }}>{activeColumn.name}</Typography>
                </Box>
              )}
            </DragOverlay>
          </DndContext>
        </>
      ) : (
        <EmptyState
          icon='tabler:columns-3'
          title='Este tablero está vacío'
          description='Agregá columnas para definir las etapas del trabajo, por ejemplo: Pendiente, En progreso y Terminado.'
        />
      )}

      <BoardDialogs detail={detail} dialog={dialog} users={users} onClose={() => setDialog(null)} />
      {openTask && (
        <TaskDrawer
          key={openTask.id}
          boardId={board.id}
          task={openTask}
          columnName={columns.find(({ id }) => id === openTask.boardColumnId)?.name}
          users={users}
          onClose={() => setOpenTask()}
        />
      )}
    </>
  )
}

export default BoardContent
