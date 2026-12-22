import { zodResolver } from '@hookform/resolvers/zod'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Stack from '@mui/material/Stack'
import { useForm, useWatch } from 'react-hook-form'
import FormField from 'src/components/FormField'
import { slugify } from 'src/lib/slug'
import type { RoleInput } from 'src/services/account'
import type { Role } from 'src/types'
import { z } from 'zod'

const schema = z.object({
  name: z
    .string()
    .trim()
    .refine(name => slugify(name).length > 0, 'Ingresá un nombre con letras o números'),
  color: z.string()
})

type Props = { role?: Role; loading: boolean; onSubmit: (input: RoleInput) => void; onClose: () => void }

const RoleDialog = ({ role, loading, onSubmit, onClose }: Props) => {
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: role?.name ?? '', color: role?.color ?? '#7367F0' }
  })
  const name = useWatch({ control, name: 'name' })
  // El identificador no cambia al editar: el backend puede estar usándolo.
  const slug = role?.slug ?? slugify(name)

  return (
    <Dialog open fullWidth maxWidth='xs' onClose={onClose} aria-labelledby='role-dialog-title'>
      <form noValidate onSubmit={handleSubmit(values => onSubmit({ ...values, slug }))}>
        <DialogTitle id='role-dialog-title'>{role ? 'Editar rol' : 'Nuevo rol'}</DialogTitle>
        <DialogContent>
          <Stack spacing={4}>
            <FormField
              name='name'
              control={control}
              label='Nombre'
              autoFocus
              helperText={slug ? `Identificador: ${slug}` : undefined}
            />
            <FormField name='color' control={control} label='Color' type='color' />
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

export default RoleDialog
