import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import { useAuth } from 'src/context/AuthContext'
import { useToastMutation } from 'src/hooks/useToastMutation'

const DemoButton = () => {
  const { enterDemo } = useAuth()
  const { mutate, isPending } = useToastMutation({ mutationFn: enterDemo, errorMessage: 'No se pudo abrir la demo' })

  return (
    <>
      <Divider sx={{ my: 6, color: 'text.disabled' }}>o</Divider>
      <Button
        fullWidth
        variant='tonal'
        loading={isPending}
        startIcon={<Icon icon='tabler:player-play' />}
        onClick={() => mutate()}
      >
        Probar la demo
      </Button>
      <Typography variant='body2' sx={{ mt: 2, textAlign: 'center', color: 'text.secondary' }}>
        Sin registro. Los datos quedan solo en tu navegador.
      </Typography>
    </>
  )
}

export default DemoButton
