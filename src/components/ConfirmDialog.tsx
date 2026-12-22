import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'

type Props = {
  title: string
  description: string
  loading: boolean
  onConfirm: () => void
  onClose: () => void
}

const ConfirmDialog = ({ title, description, loading, onConfirm, onClose }: Props) => (
  <Dialog open fullWidth maxWidth='xs' onClose={onClose} aria-labelledby='confirm-title'>
    <DialogTitle id='confirm-title'>{title}</DialogTitle>
    <DialogContent>
      <DialogContentText>{description}</DialogContentText>
    </DialogContent>
    <DialogActions>
      <Button color='secondary' onClick={onClose}>
        Cancelar
      </Button>
      <Button variant='contained' color='error' loading={loading} onClick={onConfirm}>
        Eliminar
      </Button>
    </DialogActions>
  </Dialog>
)

export default ConfirmDialog
