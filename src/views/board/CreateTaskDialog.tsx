import { zodResolver } from '@hookform/resolvers/zod'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Stack from '@mui/material/Stack'
import { useForm } from 'react-hook-form'
import type { TaskInput } from 'src/services/kanban'
import type { User } from 'src/types'
import { TaskFields, taskSchema, toTaskForm, toTaskInput } from './taskForm'

type Props = {
  columnName: string
  users: User[]
  loading: boolean
  onSubmit: (input: TaskInput) => void
  onClose: () => void
}

const CreateTaskDialog = ({ columnName, users, loading, onSubmit, onClose }: Props) => {
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: toTaskForm()
  })

  return (
    <Dialog open fullWidth maxWidth='sm' onClose={onClose} aria-labelledby='create-task-title'>
      <form noValidate onSubmit={handleSubmit(values => onSubmit(toTaskInput(values)))}>
        <DialogTitle id='create-task-title'>Nueva tarea en “{columnName}”</DialogTitle>
        <DialogContent>
          <Stack spacing={4}>
            <TaskFields control={control} users={users} autoFocus />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button color='secondary' onClick={onClose}>
            Cancelar
          </Button>
          <Button type='submit' variant='contained' loading={loading}>
            Crear tarea
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default CreateTaskDialog
