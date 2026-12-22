import { zodResolver } from '@hookform/resolvers/zod'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import Icon from 'src/@core/components/icon'
import Can from 'src/components/Can'
import ConfirmDialog from 'src/components/ConfirmDialog'
import { usePermission } from 'src/hooks/usePermission'
import { useToastMutation } from 'src/hooks/useToastMutation'
import { boardDetailQuery } from 'src/queries/kanban'
import { tasksApi, type TaskInput } from 'src/services/kanban'
import type { Task, User } from 'src/types'
import TaskComments from './comments/TaskComments'
import { TaskFields, taskSchema, toTaskForm, toTaskInput } from './taskForm'

type Props = { boardId: number; task: Task; columnName?: string; users: User[]; onClose: () => void }

const TaskDrawer = ({ boardId, task, columnName, users, onClose }: Props) => {
  const can = usePermission()
  const queryClient = useQueryClient()
  const [confirming, setConfirming] = useState(false)
  const refresh = () => queryClient.invalidateQueries({ queryKey: boardDetailQuery(boardId).queryKey })

  const { control, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: toTaskForm(task)
  })

  const update = useToastMutation({
    mutationFn: (input: TaskInput) => tasksApi.update(task.id, input),
    onSuccess: refresh,
    successMessage: 'Tarea guardada',
    errorMessage: 'No se pudo guardar la tarea'
  })
  const remove = useToastMutation({
    mutationFn: () => tasksApi.remove(task.id),
    onSuccess: async () => {
      onClose()
      await refresh()
    },
    successMessage: 'Tarea eliminada',
    errorMessage: 'No se pudo eliminar la tarea'
  })

  const onSubmit = handleSubmit(values => update.mutate(toTaskInput(values), { onSuccess: () => reset(values) }))

  return (
    <Drawer
      open
      anchor='right'
      onClose={onClose}
      slotProps={{
        paper: { role: 'dialog', 'aria-label': `Tarea ${task.name}`, sx: { width: { xs: '100%', sm: 480 } } }
      }}
    >
      <Box sx={{ p: 5, display: 'flex', alignItems: 'center', gap: 2 }}>
        <Typography variant='h5' component='h2'>
          Detalle de la tarea
        </Typography>
        {columnName && <Chip size='small' label={columnName} />}
        <Box sx={{ ml: 'auto', display: 'flex' }}>
          <Can permission='delete-tasks'>
            <IconButton aria-label='Eliminar tarea' onClick={() => setConfirming(true)}>
              <Icon icon='tabler:trash' fontSize='1.25rem' />
            </IconButton>
          </Can>
          <IconButton aria-label='Cerrar' onClick={onClose}>
            <Icon icon='tabler:x' fontSize='1.25rem' />
          </IconButton>
        </Box>
      </Box>
      <Divider />
      <Box sx={{ p: 5, overflowY: 'auto' }}>
        <Stack component='form' noValidate spacing={4} onSubmit={onSubmit}>
          <TaskFields control={control} users={users} disabled={!can('edit-tasks')} />
          <Can permission='edit-tasks'>
            <Button
              type='submit'
              variant='contained'
              disabled={!formState.isDirty}
              loading={update.isPending}
              sx={{ alignSelf: 'flex-start' }}
            >
              Guardar cambios
            </Button>
          </Can>
        </Stack>
        <Divider sx={{ my: 6 }} />
        <TaskComments taskId={task.id} users={users} />
      </Box>
      {confirming && (
        <ConfirmDialog
          title='¿Eliminar la tarea?'
          description={`Se va a eliminar "${task.name}" con sus comentarios. No se puede deshacer.`}
          loading={remove.isPending}
          onConfirm={() => remove.mutate()}
          onClose={() => setConfirming(false)}
        />
      )}
    </Drawer>
  )
}

export default TaskDrawer
