import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import Link from 'next/link'
import Icon from 'src/@core/components/icon'
import ActionsMenu, { type MenuAction } from 'src/components/ActionsMenu'
import { usePermission } from 'src/hooks/usePermission'
import { formatDate } from 'src/lib/dates'
import { getAvatarColor } from 'src/lib/people'
import type { Board } from 'src/types'

type Props = { board: Board; onRename: () => void; onDelete: () => void }

const BoardCard = ({ board, onRename, onDelete }: Props) => {
  const can = usePermission()
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: board.id
  })

  const actions: MenuAction[] = [
    ...(can('edit-boards') ? [{ label: 'Cambiar nombre', icon: 'tabler:pencil', onClick: onRename }] : []),
    ...(can('delete-boards') ? [{ label: 'Eliminar', icon: 'tabler:trash', onClick: onDelete, danger: true }] : [])
  ]

  return (
    <Card
      component='li'
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      sx={{ position: 'relative', opacity: isDragging ? 0.6 : 1, zIndex: isDragging ? 1 : 'auto' }}
    >
      <CardActionArea
        component={Link}
        href={`/kanban/boards/${board.id}`}
        sx={{ p: 5, height: '100%', minHeight: 136 }}
      >
        <Box sx={{ mb: 4, width: 36, height: 6, borderRadius: 3, bgcolor: getAvatarColor(board.id) }} />
        <Typography variant='h5' component='h2' sx={{ pr: 14, overflowWrap: 'anywhere' }}>
          {board.name}
        </Typography>
        {board.createdAt && (
          <Typography variant='body2' sx={{ mt: 2, color: 'text.secondary' }}>
            Creado el {formatDate(board.createdAt)}
          </Typography>
        )}
      </CardActionArea>
      <Box sx={{ position: 'absolute', top: 12, right: 8, display: 'flex' }}>
        {can('edit-boards') && (
          <IconButton
            size='small'
            ref={setActivatorNodeRef}
            {...attributes}
            {...listeners}
            aria-label={`Mover ${board.name}`}
            sx={{ cursor: 'grab', touchAction: 'none' }}
          >
            <Icon icon='tabler:grip-vertical' fontSize='1.125rem' />
          </IconButton>
        )}
        <ActionsMenu label={`Acciones de ${board.name}`} actions={actions} />
      </Box>
    </Card>
  )
}

export default BoardCard
