import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'
import Icon from 'src/@core/components/icon'

type Props = { icon: string; title: string; description?: string; action?: ReactNode }

const EmptyState = ({ icon, title, description, action }: Props) => (
  <Box sx={{ py: 16, px: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
    <Box sx={{ mb: 4, p: 4, display: 'flex', borderRadius: '50%', bgcolor: 'action.selected', color: 'primary.main' }}>
      <Icon icon={icon} fontSize='2rem' />
    </Box>
    <Typography variant='h5' component='h2'>
      {title}
    </Typography>
    {description && <Typography sx={{ mt: 1, maxWidth: 440, color: 'text.secondary' }}>{description}</Typography>}
    {action && <Box sx={{ mt: 5 }}>{action}</Box>}
  </Box>
)

export default EmptyState
