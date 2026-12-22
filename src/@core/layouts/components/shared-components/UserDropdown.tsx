import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/router'
import { useState } from 'react'
import Icon from 'src/@core/components/icon'
import UserAvatar from 'src/components/UserAvatar'
import { useAuth } from 'src/context/AuthContext'
import { getFullName } from 'src/lib/people'
import { isDemoSession } from 'src/lib/session'

const UserDropdown = () => {
  const { logout, user } = useAuth()
  const router = useRouter()
  const queryClient = useQueryClient()
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  if (!user) return null

  const restartDemo = async () => {
    const { resetDatabase } = await import('src/demo/database')
    resetDatabase()
    setAnchorEl(null)
    // El tablero abierto puede no existir en los datos originales.
    await router.push('/kanban')
    await queryClient.resetQueries()
  }

  return (
    <>
      <IconButton
        aria-label='Abrir menú de usuario'
        aria-haspopup='true'
        aria-expanded={Boolean(anchorEl)}
        onClick={event => setAnchorEl(event.currentTarget)}
        sx={{ ml: 1, p: 0.5 }}
      >
        <UserAvatar user={user} size={36} />
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        slotProps={{ paper: { sx: { minWidth: 230, mt: 3 } } }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Box component='li' sx={{ px: 5, py: 2 }}>
          <Typography sx={{ fontWeight: 600 }}>{getFullName(user)}</Typography>
          <Typography variant='body2' sx={{ color: 'text.secondary' }}>
            {user.email}
          </Typography>
        </Box>
        <Divider component='li' sx={{ my: 2 }} />
        {isDemoSession() && (
          <MenuItem onClick={restartDemo}>
            <ListItemIcon>
              <Icon icon='tabler:refresh' />
            </ListItemIcon>
            Reiniciar la demo
          </MenuItem>
        )}
        <MenuItem onClick={logout}>
          <ListItemIcon>
            <Icon icon='tabler:logout' />
          </ListItemIcon>
          Cerrar sesión
        </MenuItem>
      </Menu>
    </>
  )
}

export default UserDropdown
