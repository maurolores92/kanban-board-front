import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Link from 'next/link'

const ErrorPage = ({ title, description }: { title: string; description: string }) => (
  <Box className='content-center' sx={{ flexDirection: 'column', textAlign: 'center' }}>
    <Typography variant='h2' component='h1'>
      {title}
    </Typography>
    <Typography sx={{ mt: 2, mb: 6, color: 'text.secondary' }}>{description}</Typography>
    <Button component={Link} href='/' variant='contained'>
      Volver al inicio
    </Button>
    <Box component='img' src='/images/pages/404.png' alt='' sx={{ mt: 10, maxWidth: '100%', maxHeight: 380 }} />
  </Box>
)

export default ErrorPage
