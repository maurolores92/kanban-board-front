import Box from '@mui/material/Box'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import Typography from '@mui/material/Typography'
import { useRouter } from 'next/router'
import Icon from 'src/@core/components/icon'
import { formatRelative } from 'src/lib/dates'
import { useNotificationActions } from 'src/queries/notifications'
import type { AppNotification } from 'src/types'

type Props = { notifications: AppNotification[]; onOpen?: () => void }

const NotificationList = ({ notifications, onOpen }: Props) => {
  const router = useRouter()
  const { markAsRead } = useNotificationActions()

  const handleOpen = ({ id, isRead, data }: AppNotification) => {
    if (!isRead) markAsRead.mutate(id)
    if (data?.boardId) {
      void router.push({
        pathname: '/kanban/boards/[id]',
        query: { id: data.boardId, ...(data.taskId ? { taskId: data.taskId } : {}) }
      })
    }
    onOpen?.()
  }

  if (!notifications.length) {
    return (
      <Box sx={{ p: 8, textAlign: 'center', color: 'text.secondary' }}>
        <Icon icon='tabler:bell-check' fontSize='2rem' />
        <Typography>No hay notificaciones</Typography>
      </Box>
    )
  }

  return (
    <List disablePadding>
      {notifications.map(notification => (
        <ListItem key={notification.id} disablePadding divider>
          <ListItemButton onClick={() => handleOpen(notification)} sx={{ alignItems: 'flex-start', gap: 3 }}>
            <Box
              role='img'
              aria-label={notification.isRead ? 'Leída' : 'No leída'}
              sx={{
                mt: 2.5,
                width: 8,
                height: 8,
                flexShrink: 0,
                borderRadius: '50%',
                bgcolor: notification.isRead ? 'transparent' : 'primary.main'
              }}
            />
            <ListItemText
              primary={notification.title}
              secondary={
                <>
                  {notification.message}
                  {notification.createdAt && (
                    <Box component='span' sx={{ display: 'block', mt: 0.5, color: 'text.disabled' }}>
                      {formatRelative(notification.createdAt)}
                    </Box>
                  )}
                </>
              }
              slotProps={{ primary: { sx: { fontWeight: notification.isRead ? 400 : 600 } } }}
            />
          </ListItemButton>
        </ListItem>
      ))}
    </List>
  )
}

export default NotificationList
