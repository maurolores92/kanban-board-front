import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'

const FooterContent = () => (
  <Typography variant='body2' sx={{ color: 'text.secondary' }}>
    {`© ${new Date().getFullYear()} · Hecho por `}
    <Link href='https://github.com/maurolores92' target='_blank' rel='noreferrer'>
      Mauricio Lores
    </Link>
  </Typography>
)

export default FooterContent
