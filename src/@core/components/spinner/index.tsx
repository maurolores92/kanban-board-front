import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import BrandLogo from 'src/components/BrandLogo'

const FallbackSpinner = () => (
  <Box
    role='status'
    aria-label='Cargando'
    sx={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center'
    }}
  >
    <BrandLogo size={56} />
    <CircularProgress disableShrink size={28} sx={{ mt: 6 }} />
  </Box>
)

export default FallbackSpinner
