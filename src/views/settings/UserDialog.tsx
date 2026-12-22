import { zodResolver } from '@hookform/resolvers/zod'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import { useForm } from 'react-hook-form'
import FormField from 'src/components/FormField'
import type { UserInput } from 'src/services/account'
import type { Role, User } from 'src/types'
import PasswordField from 'src/views/auth/PasswordField'
import { z } from 'zod'

const baseSchema = z.object({
  name: z.string().trim().min(1, 'Ingresá el nombre'),
  lastName: z.string().trim().min(1, 'Ingresá el apellido'),
  email: z.email('Ingresá un email válido'),
  roleId: z.string(),
  password: z.string()
})
const createSchema = baseSchema.extend({
  password: z.string().min(6, 'Usá al menos 6 caracteres').max(20, 'Usá 20 caracteres como máximo')
})

type Props = {
  user?: User
  roles: Role[]
  loading: boolean
  onSubmit: (input: UserInput) => void
  onClose: () => void
}

const UserDialog = ({ user, roles, loading, onSubmit, onClose }: Props) => {
  // El rol de quien administra el equipo no se puede cambiar.
  const availableRoles = user?.isAdmin && user.role ? [user.role] : roles
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(user ? baseSchema : createSchema),
    defaultValues: {
      name: user?.name ?? '',
      lastName: user?.lastName ?? '',
      email: user?.email ?? '',
      roleId: user?.role ? String(user.role.id) : '',
      password: ''
    }
  })

  return (
    <Dialog open fullWidth maxWidth='sm' onClose={onClose} aria-labelledby='user-dialog-title'>
      <form
        noValidate
        autoComplete='off'
        onSubmit={handleSubmit(({ roleId, ...values }) => onSubmit({ ...values, roleId: Number(roleId) || null }))}
      >
        <DialogTitle id='user-dialog-title'>{user ? 'Editar usuario' : 'Nuevo usuario'}</DialogTitle>
        <DialogContent>
          <Stack spacing={4}>
            <FormField name='name' control={control} label='Nombre' autoFocus />
            <FormField name='lastName' control={control} label='Apellido' />
            <FormField name='email' control={control} label='Email' type='email' />
            {!user && (
              <PasswordField name='password' control={control} label='Contraseña' autoComplete='new-password' />
            )}
            <FormField
              select
              name='roleId'
              control={control}
              label='Rol'
              disabled={user?.isAdmin}
              slotProps={{ select: { displayEmpty: true } }}
            >
              <MenuItem value=''>Sin rol</MenuItem>
              {availableRoles.map(role => (
                <MenuItem key={role.id} value={String(role.id)}>
                  {role.name}
                </MenuItem>
              ))}
            </FormField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button color='secondary' onClick={onClose}>
            Cancelar
          </Button>
          <Button type='submit' variant='contained' loading={loading}>
            Guardar
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default UserDialog
