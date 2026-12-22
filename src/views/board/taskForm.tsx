import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import type { Control } from 'react-hook-form'
import FormField from 'src/components/FormField'
import { usePermission } from 'src/hooks/usePermission'
import { getFullName } from 'src/lib/people'
import type { TaskInput } from 'src/services/kanban'
import type { Priority, Task, User } from 'src/types'
import { PRIORITIES } from './priorities'
import { z } from 'zod'

export const taskSchema = z.object({
  name: z.string().trim().min(1, 'Ingresá un título').max(255, 'Usá 255 caracteres como máximo'),
  description: z.string().trim(),
  priority: z.string(),
  dueDate: z.string(),
  assignedUserId: z.string()
})

export type TaskFormValues = z.infer<typeof taskSchema>

export const toTaskForm = (task?: Task): TaskFormValues => ({
  name: task?.name ?? '',
  description: task?.description ?? '',
  priority: task?.priority ?? '',
  dueDate: task?.dueDate ?? '',
  assignedUserId: task?.assignedUserId ? String(task.assignedUserId) : ''
})

export const toTaskInput = ({ assignedUserId, priority, dueDate, ...values }: TaskFormValues): TaskInput => ({
  ...values,
  priority: (priority || null) as Priority | null,
  dueDate: dueDate || null,
  assignedUserId: assignedUserId ? Number(assignedUserId) : null
})

type Props = { control: Control<TaskFormValues>; users: User[]; disabled?: boolean; autoFocus?: boolean }

export const TaskFields = ({ control, users, disabled, autoFocus }: Props) => {
  const can = usePermission()

  return (
    <>
      <FormField name='name' control={control} label='Título' disabled={disabled} autoFocus={autoFocus} />
      <FormField name='description' control={control} label='Descripción' multiline minRows={3} disabled={disabled} />
      <FormField
        select
        name='assignedUserId'
        control={control}
        label='Persona asignada'
        disabled={disabled || !can('assign-tasks')}
        slotProps={{ select: { displayEmpty: true } }}
      >
        <MenuItem value=''>Sin asignar</MenuItem>
        {users.map(user => (
          <MenuItem key={user.id} value={String(user.id)}>
            {getFullName(user)}
          </MenuItem>
        ))}
      </FormField>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={4}>
        <FormField
          select
          name='priority'
          control={control}
          label='Prioridad'
          disabled={disabled}
          slotProps={{ select: { displayEmpty: true } }}
        >
          <MenuItem value=''>Sin prioridad</MenuItem>
          {Object.entries(PRIORITIES).map(([value, { label }]) => (
            <MenuItem key={value} value={value}>
              {label}
            </MenuItem>
          ))}
        </FormField>
        <FormField name='dueDate' control={control} label='Vencimiento' type='date' disabled={disabled} />
      </Stack>
    </>
  )
}
