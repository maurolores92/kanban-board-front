import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import type { Role } from 'src/types'

const RoleChip = ({ role }: { role: Role }) => (
  <Chip
    size='small'
    variant='outlined'
    label={role.name}
    icon={
      <Box
        component='span'
        sx={{ ml: '8px !important', width: 8, height: 8, borderRadius: '50%', bgcolor: role.color ?? 'text.disabled' }}
      />
    }
  />
)

export default RoleChip
