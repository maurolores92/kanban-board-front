import { queryOptions, useQueryClient } from '@tanstack/react-query'
import { useToastMutation } from 'src/hooks/useToastMutation'
import { notificationsApi } from 'src/services/account'
import type { NotificationStatus } from 'src/types'

export const NOTIFICATIONS_KEY = ['notifications']

export const notificationsQuery = (status: NotificationStatus) =>
  queryOptions({ queryKey: [...NOTIFICATIONS_KEY, status], queryFn: () => notificationsApi.list(status) })

export const useNotificationActions = () => {
  const queryClient = useQueryClient()
  const refresh = () => queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY })

  const markAsRead = useToastMutation({
    mutationFn: notificationsApi.markAsRead,
    onSuccess: refresh,
    errorMessage: 'No se pudo marcar la notificación como leída'
  })
  const markAllAsRead = useToastMutation({
    mutationFn: notificationsApi.markAllAsRead,
    onSuccess: refresh,
    errorMessage: 'No se pudieron marcar las notificaciones como leídas'
  })

  return { markAsRead, markAllAsRead }
}
