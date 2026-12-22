import Badge from '@mui/material/Badge'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import Popover from '@mui/material/Popover'
import Typography from '@mui/material/Typography'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { useState } from 'react'
import Icon from 'src/@core/components/icon'
import { notificationsQuery, useNotificationActions } from 'src/queries/notifications'
import NotificationList from './NotificationList'

const NotificationsBell = () => {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  const { data: unread = [] } = useQuery(notificationsQuery('unread'))
  const { markAllAsRead } = useNotificationActions()
  const close = () => setAnchorEl(null)

  return (
    <>
      <IconButton
        color='inherit'
        aria-haspopup='true'
        aria-label={`Notificaciones: ${unread.length} sin leer`}
        onClick={event => setAnchorEl(event.currentTarget)}
      >
        <Badge color='error' badgeContent={unread.length} max={9}>
          <Icon icon='tabler:bell' />
        </Badge>
      </IconButton>
      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={close}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { mt: 3, width: 380, maxWidth: 'calc(100vw - 32px)' } } }}
      >
        <Box sx={{ px: 4, py: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant='h6' component='h2' sx={{ fontWeight: 600 }}>
            Sin leer
          </Typography>
          {unread.length > 0 && (
            <Button size='small' loading={markAllAsRead.isPending} onClick={() => markAllAsRead.mutate()}>
              Marcar todas como leídas
            </Button>
          )}
        </Box>
        <Divider />
        <Box sx={{ maxHeight: 360, overflowY: 'auto' }}>
          <NotificationList notifications={unread} onOpen={close} />
        </Box>
        <Box sx={{ p: 3 }}>
          <Button fullWidth variant='tonal' component={Link} href='/notifications' onClick={close}>
            Ver todas
          </Button>
        </Box>
      </Popover>
    </>
  )
}

export default NotificationsBell
