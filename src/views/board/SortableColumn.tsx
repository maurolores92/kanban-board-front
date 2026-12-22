import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import { useMemo } from 'react'
import Icon from 'src/@core/components/icon'
import ActionsMenu, { type MenuAction } from 'src/components/ActionsMenu'
import Can from 'src/components/Can'
import { usePermission } from 'src/hooks/usePermission'
import type { BoardColumn, Task } from 'src/types'
import type { BoardDialog } from './BoardDialogs'
import { toColumnDndId, toTaskDndId } from './dnd'
import SortableTask from './SortableTask'

type Props = {
  column: BoardColumn
  tasks: Task[]
  total: number
  dragDisabled: boolean
  /** La última columna reúne las tareas terminadas. */
  done: boolean
  onOpenTask: (task: Task) => void
  onDialog: (dialog: BoardDialog) => void
}

const SortableColumn = ({ column, tasks, total, dragDisabled, done, onOpenTask, onDialog }: Props) => {
  const can = usePermission()
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: toColumnDndId(column.id)
  })
  const taskIds = useMemo(() => tasks.map(({ id }) => toTaskDndId(id)), [tasks])

  const open = (type: 'suggest-tasks' | 'rename-column' | 'delete-column') => () => onDialog({ type, column })
  const actions: MenuAction[] = [
    ...(can('create-tasks')
      ? [{ label: 'Generar tareas con IA', icon: 'tabler:sparkles', onClick: open('suggest-tasks') }]
      : []),
    ...(can('edit-columns')
      ? [{ label: 'Cambiar nombre', icon: 'tabler:pencil', onClick: open('rename-column') }]
      : []),
    ...(can('delete-columns')
      ? [{ label: 'Eliminar columna', icon: 'tabler:trash', onClick: open('delete-column'), danger: true }]
      : [])
  ]

  return (
    <Box
      component='section'
      ref={setNodeRef}
      aria-label={`Columna ${column.name}`}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      sx={{
        width: { xs: 'min(300px, 82vw)', sm: 270 },
        flexShrink: 0,
        borderRadius: 1,
        border: theme => `1px solid ${theme.palette.divider}`,
        bgcolor: 'action.hover',
        opacity: isDragging ? 0.4 : 1
      }}
    >
      <Box component='header' sx={{ p: 3, pb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
        <Can permission='reorder-columns'>
          <IconButton
            size='small'
            ref={setActivatorNodeRef}
            {...attributes}
            {...listeners}
            aria-label={`Mover columna ${column.name}`}
            sx={{ ml: -1, cursor: 'grab', touchAction: 'none' }}
          >
            <Icon icon='tabler:grip-vertical' fontSize='1rem' />
          </IconButton>
        </Can>
        <Typography component='h2' noWrap title={column.name} sx={{ fontWeight: 600 }}>
          {column.name}
        </Typography>
        <Chip size='small' label={tasks.length === total ? total : `${tasks.length}/${total}`} />
        <Box sx={{ ml: 'auto' }}>
          <ActionsMenu label={`Acciones de ${column.name}`} actions={actions} />
        </Box>
      </Box>

      <SortableContext items={taskIds} strategy={verticalListSortingStrategy} disabled={dragDisabled}>
        <Box
          component='ul'
          sx={{
            m: 0,
            p: 3,
            minHeight: 96,
            maxHeight: { xs: 'none', md: 'calc(100vh - 400px)' },
            overflowY: 'auto',
            listStyle: 'none',
            display: 'flex',
            flexDirection: 'column',
            gap: 2.5,
            scrollbarWidth: 'thin'
          }}
        >
          {tasks.map(task => (
            <SortableTask
              key={task.id}
              task={task}
              columnId={column.id}
              disabled={dragDisabled}
              done={done}
              onOpen={onOpenTask}
            />
          ))}
          {!tasks.length && (
            <Typography
              component='li'
              variant='body2'
              sx={{
                py: 6,
                borderRadius: 1,
                textAlign: 'center',
                color: 'text.secondary',
                border: theme => `1px dashed ${theme.palette.divider}`
              }}
            >
              {total ? 'Ninguna tarea coincide' : 'Sin tareas'}
            </Typography>
          )}
        </Box>
      </SortableContext>

      <Can permission='create-tasks'>
        <Box sx={{ px: 3, pb: 3 }}>
          <Button
            fullWidth
            size='small'
            color='secondary'
            startIcon={<Icon icon='tabler:plus' />}
            onClick={() => onDialog({ type: 'create-task', column })}
            sx={{ justifyContent: 'flex-start', color: 'text.secondary' }}
          >
            Agregar tarea
          </Button>
        </Box>
      </Can>
    </Box>
  )
}

export default SortableColumn
