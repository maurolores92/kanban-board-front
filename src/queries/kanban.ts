import { queryOptions } from '@tanstack/react-query'
import { boardsApi, commentsApi } from 'src/services/kanban'
import { usersApi } from 'src/services/account'

export const boardsQuery = () => queryOptions({ queryKey: ['boards'], queryFn: boardsApi.list })

export const boardDetailQuery = (boardId: number) =>
  queryOptions({
    queryKey: ['boards', boardId],
    queryFn: () => boardsApi.detail(boardId),
    enabled: Number.isInteger(boardId) && boardId > 0
  })

export const commentsQuery = (taskId: number) =>
  queryOptions({ queryKey: ['comments', taskId], queryFn: () => commentsApi.list(taskId) })

export const usersQuery = () => queryOptions({ queryKey: ['users'], queryFn: usersApi.list })
