import Box from '@mui/material/Box'
import Card, { type CardProps } from '@mui/material/Card'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import UserAvatar from 'src/components/UserAvatar'
import { formatDay, isOverdue } from 'src/lib/dates'
import type { Task } from 'src/types'
import { PRIORITIES } from './priorities'

type Props = Omit<CardProps, 'draggable'> & { task: Task; draggable?: boolean; overlay?: boolean; done?: boolean }

const DueDate = ({ day, overdue }: { day: string; overdue: boolean }) => (
  <Typography
    component='span'
    variant='body2'
    sx={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 1,
      fontWeight: overdue ? 600 : undefined,
      color: overdue ? 'error.main' : 'text.secondary'
    }}
  >
    <Icon icon='tabler:calendar' fontSize='1rem' />
    <span>
      {overdue && 'Venció el '}
      {formatDay(day)}
    </span>
  </Typography>
)

const TaskCard = ({ task, draggable = false, overlay = false, done = false, ...props }: Props) => (
  <Card
    elevation={overlay ? 8 : 1}
    {...props}
    sx={{
      p: 3.5,
      cursor: overlay ? 'grabbing' : draggable ? 'grab' : 'pointer',
      userSelect: 'none',
      WebkitTouchCallout: 'none',
      border: '1px solid transparent',
      transform: overlay ? 'rotate(2deg)' : undefined,
      transition: 'border-color .15s ease',
      '&:hover, &:focus-visible': { borderColor: 'primary.main', outline: 'none' }
    }}
  >
    <Typography sx={{ fontWeight: 500, overflowWrap: 'anywhere' }}>{task.name}</Typography>
    {task.description && (
      <Typography
        variant='body2'
        sx={{
          mt: 1,
          color: 'text.secondary',
          overflow: 'hidden',
          overflowWrap: 'anywhere',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical'
        }}
      >
        {task.description}
      </Typography>
    )}
    {(task.priority || task.dueDate || task.assignedUser) && (
      <Box sx={{ mt: 2.5, minHeight: 26, display: 'flex', alignItems: 'center', gap: 2 }}>
        {task.priority && (
          <Chip
            size='small'
            variant='outlined'
            color={PRIORITIES[task.priority].color}
            label={PRIORITIES[task.priority].label}
            aria-label={`Prioridad ${PRIORITIES[task.priority].label.toLowerCase()}`}
          />
        )}
        {task.dueDate && <DueDate day={task.dueDate} overdue={!done && isOverdue(task.dueDate)} />}
        {task.assignedUser && (
          <Box sx={{ ml: 'auto' }}>
            <UserAvatar user={task.assignedUser} size={26} tooltip={!overlay} />
          </Box>
        )}
      </Box>
    )}
  </Card>
)

export default TaskCard
