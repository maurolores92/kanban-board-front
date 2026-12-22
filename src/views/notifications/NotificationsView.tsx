import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Skeleton from '@mui/material/Skeleton'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import PageHeader from 'src/components/PageHeader'
import QueryError from 'src/components/QueryError'
import { notificationsQuery, useNotificationActions } from 'src/queries/notifications'
import type { NotificationStatus } from 'src/types'
import NotificationList from './NotificationList'

const NotificationsView = () => {
  const [status, setStatus] = useState<NotificationStatus>('all')
  const { data, error, refetch } = useQuery(notificationsQuery(status))
  const { markAllAsRead } = useNotificationActions()

  return (
    <>
      <PageHeader
        title='Notificaciones'
        subtitle='Menciones y tareas que te asignaron.'
        actions={
          <Button variant='tonal' loading={markAllAsRead.isPending} onClick={() => markAllAsRead.mutate()}>
            Marcar todas como leídas
          </Button>
        }
      />
      <Card>
        <Tabs
          value={status}
          aria-label='Filtrar notificaciones'
          onChange={(_, value: NotificationStatus) => setStatus(value)}
          sx={{ px: 4, borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab value='all' label='Todas' />
          <Tab value='unread' label='Sin leer' />
          <Tab value='read' label='Leídas' />
        </Tabs>
        {error ? (
          <QueryError error={error} onRetry={refetch} />
        ) : data ? (
          <NotificationList notifications={data} />
        ) : (
          <Skeleton variant='rectangular' height={240} />
        )}
      </Card>
    </>
  )
}

export default NotificationsView
