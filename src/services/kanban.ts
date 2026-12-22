import type { Board, BoardColumn, BoardDetail, Priority, Task, TaskComment, TaskSuggestion } from 'src/types'
import type { TaskMove } from 'src/lib/board'
import { http } from './http'

export type TaskInput = {
  name: string
  description?: string
  priority?: Priority | null
  dueDate?: string | null
  assignedUserId?: number | null
}

type BoardResponse = Board & { columns: (BoardColumn & { tasks: Task[] })[] }

const createInOrder = async <TInput, TOutput>(
  items: TInput[],
  create: (item: TInput, index: number) => Promise<TOutput>
) => {
  const created: TOutput[] = []
  for (const [index, item] of items.entries()) created.push(await create(item, index))

  return created
}

export const boardsApi = {
  list: async () => (await http.get<Board[]>('/boards')) ?? [],

  detail: async (boardId: number): Promise<BoardDetail> => {
    const { columns, ...board } = await http.get<BoardResponse>(`/boards/${boardId}`)

    return {
      board,
      columns: columns.map(({ tasks: _tasks, ...column }) => column),
      tasks: Object.fromEntries(columns.map(({ id, tasks }) => [id, tasks]))
    }
  },

  create: (name: string, position: number) => http.post<Board>('/boards', { name, position }),
  createMany: (names: string[], startAt: number) =>
    createInOrder(names, (name, index) => boardsApi.create(name, startAt + index)),
  rename: (id: number, name: string) => http.put<Board>(`/boards/${id}`, { name }),
  remove: (id: number) => http.remove(`/boards/${id}`),
  reorder: (boardIds: number[]) => http.put<void>('/boards/reorder', { boardIds }),
  suggest: async (prompt: string) =>
    (await http.post<{ boards: string[] }>('/boards/generate-with-ai', { prompt })).boards ?? []
}

export const columnsApi = {
  create: (boardId: number, name: string, position: number) =>
    http.post<BoardColumn>(`/boards/${boardId}/columns`, { name, position }),
  createMany: (boardId: number, names: string[], startAt: number) =>
    createInOrder(names, (name, index) => columnsApi.create(boardId, name, startAt + index)),
  rename: (id: number, name: string) => http.put<BoardColumn>(`/columns/${id}`, { name }),
  remove: (id: number) => http.remove(`/columns/${id}`),
  reorder: (columns: BoardColumn[]) =>
    http.put<void>('/columns/reorder', { items: columns.map(({ id, position }) => ({ id, position })) }),
  suggest: async (boardId: number, prompt: string) =>
    (await http.post<{ columns: string[] }>(`/boards/${boardId}/columns/generate-with-ai`, { prompt })).columns ?? []
}

export const tasksApi = {
  create: (columnId: number, { assignedUserId, ...input }: TaskInput, position: number) =>
    http.post<Task>(`/columns/${columnId}/tasks`, {
      ...input,
      position,
      ...(assignedUserId ? { assignedUserId } : {})
    }),
  createMany: (columnId: number, tasks: TaskSuggestion[], startAt: number) =>
    createInOrder(tasks, (task, index) => tasksApi.create(columnId, task, startAt + index)),
  update: (id: number, input: TaskInput) => http.put<Task>(`/tasks/${id}`, input),
  remove: (id: number) => http.remove(`/tasks/${id}`),
  move: async ({ id, ...target }: TaskMove) => {
    await http.put<Task>(`/tasks/${id}/move`, target)
  },
  suggest: async (columnId: number, prompt: string) =>
    (await http.post<{ tasks: TaskSuggestion[] }>(`/columns/${columnId}/tasks/generate-with-ai`, { prompt })).tasks ??
    []
}

export type CommentInput = { content: string; mentionedUserIds: number[]; parentCommentId?: number }

export const commentsApi = {
  list: (taskId: number) => http.get<TaskComment[]>(`/tasks/${taskId}/comments`),
  create: (taskId: number, { parentCommentId, ...input }: CommentInput) =>
    http.post<TaskComment>(
      parentCommentId ? `/comments/${parentCommentId}/replies` : `/tasks/${taskId}/comments`,
      input
    ),
  remove: (id: number) => http.remove(`/comments/${id}`)
}
