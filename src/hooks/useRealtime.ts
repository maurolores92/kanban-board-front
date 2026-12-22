import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import toast from 'react-hot-toast'
import { io } from 'socket.io-client'
import { HAS_BACKEND, SOCKET_URL } from 'src/configs/env'
import { useAuth } from 'src/context/AuthContext'
import { getToken, isDemoSession } from 'src/lib/session'
import { boardDetailQuery, boardsQuery } from 'src/queries/kanban'
import { NOTIFICATIONS_KEY } from 'src/queries/notifications'

type BoardChange = { boardId: number; userId: number }

/** Mantiene una conexión por usuario, que el backend identifica con el token, y refresca lo que cambió. */
export const useRealtime = () => {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const userId = user?.id

  useEffect(() => {
    if (!userId || !HAS_BACKEND || isDemoSession()) return

    const socket = io(`${SOCKET_URL}/realtime`, { transports: ['websocket'], auth: { token: getToken() } })

    socket.on('new_notification', ({ title }: { title: string }) => {
      toast(title)
      void queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY })
    })
    socket.on('board_changed', ({ boardId, userId: author }: BoardChange) => {
      // Los cambios propios ya están en pantalla.
      if (author === userId) return
      void queryClient.invalidateQueries({ queryKey: boardDetailQuery(boardId).queryKey })
      void queryClient.invalidateQueries({ queryKey: boardsQuery().queryKey, exact: true })
    })

    return () => {
      socket.disconnect()
    }
  }, [userId, queryClient])
}
