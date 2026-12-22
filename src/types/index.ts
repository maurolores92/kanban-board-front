export type Permission = {
  id: number
  name: string
  slug: string
  description: string
  type: 'page' | 'component' | 'action'
  resource: string
}

export type AuthUser = {
  id: number
  name: string
  lastName?: string
  email: string
  phone?: string
  role?: string | null
  isAdmin?: boolean
  permissions: Permission[]
}

export type User = {
  id: number
  name: string
  lastName?: string
  email: string
  isAdmin?: boolean
  role?: Role | null
}

export type Role = {
  id: number
  name: string
  slug: string
  color?: string
  /** `null` en los roles globales; el id del admin en los personalizados. */
  userId?: number | null
}

export type Board = {
  id: number
  name: string
  position?: number
  createdAt?: string
}

export type BoardColumn = {
  id: number
  boardId?: number
  name: string
  position: number
}

export type Priority = 'low' | 'medium' | 'high'

export type Task = {
  id: number
  name: string
  description?: string | null
  position: number
  boardColumnId: number
  priority?: Priority | null
  /** Fecha sin hora, con formato AAAA-MM-DD. */
  dueDate?: string | null
  assignedUserId?: number | null
  assignedUser?: User | null
}

export type TasksByColumn = Record<number, Task[]>

export type BoardDetail = {
  board: Board
  columns: BoardColumn[]
  tasks: TasksByColumn
}

export type TaskSuggestion = {
  name: string
  description?: string
}

export type TaskComment = {
  id: number
  taskId: number
  parentCommentId?: number | null
  content: string
  createdBy: number
  createdAt?: string
  isDeleted?: boolean
  author?: User
  replies: TaskComment[]
}

export type NotificationStatus = 'all' | 'read' | 'unread'

export type AppNotification = {
  id: number
  type: string
  title: string
  message: string
  isRead: boolean
  createdAt?: string
  data?: {
    boardId?: number
    taskId?: number
    taskName?: string
    commentContent?: string
  } | null
}
