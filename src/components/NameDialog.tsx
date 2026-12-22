import { zodResolver } from '@hookform/resolvers/zod'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import { useForm } from 'react-hook-form'
import FormField from 'src/components/FormField'
import { z } from 'zod'

const schema = z.object({
  name: z.string().trim().min(1, 'Ingresá un nombre').max(100, 'Usá 100 caracteres como máximo')
})

type Props = {
  title: string
  placeholder?: string
  initialName?: string
  loading: boolean
  onSubmit: (name: string) => void
  onClose: () => void
}

/** Alta o edición de algo que solo tiene nombre: un tablero o una columna. */
const NameDialog = ({ title, placeholder, initialName = '', loading, onSubmit, onClose }: Props) => {
  const { control, handleSubmit } = useForm({ resolver: zodResolver(schema), defaultValues: { name: initialName } })

  return (
    <Dialog open fullWidth maxWidth='xs' onClose={onClose} aria-labelledby='name-dialog-title'>
      <form noValidate onSubmit={handleSubmit(({ name }) => onSubmit(name))}>
        <DialogTitle id='name-dialog-title'>{title}</DialogTitle>
        <DialogContent>
          <FormField name='name' control={control} label='Nombre' placeholder={placeholder} autoFocus />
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

export default NameDialog
