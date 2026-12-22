import { moveTask, reindexTasks, sortByPosition } from 'src/lib/board'
import type { BoardColumn, Role, Task, TaskComment, User } from 'src/types'
import { DEMO_USER_ID, type DemoDatabase } from './seed'
import { DEMO_BOARDS, getDemoColumns, getDemoTasks } from './suggestions'

export type DemoRequest = {
  method: string
  path: string
  params?: Record<string, unknown>
  body?: Record<string, unknown>
}

export class DemoHttpError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message)
  }
}

type Context = { db: DemoDatabase; ids: number[]; params: Record<string, unknown>; body: Record<string, unknown> }
type Handler = (context: Context) => unknown

const findOrFail = <T extends { id: number }>(items: T[], id: number): T => {
  const item = items.find(candidate => candidate.id === id)
  if (!item) throw new DemoHttpError(404, 'No encontrado')

  return item
}

const removeById = <T extends { id: number }>(items: T[], id: number) => {
  findOrFail(items, id)
  items.splice(
    items.findIndex(item => item.id === id),
    1
  )
}

const withAssignee = (db: DemoDatabase, task: Task): Task => ({
  ...task,
  assignedUser: db.users.find(user => user.id === task.assignedUserId) ?? null
})

const getTasks = (db: DemoDatabase, columnId: number) =>
  sortByPosition(db.tasks.filter(task => task.boardColumnId === columnId))

const removeColumn = (db: DemoDatabase, columnId: number) => {
  db.tasks = db.tasks.filter(task => task.boardColumnId !== columnId)
  removeById(db.columns, columnId)
}

const addComment = ({ db, body }: Context, taskId: number, parentCommentId?: number) => {
  findOrFail(db.tasks, taskId)
  const comment = {
    id: db.nextId++,
    taskId,
    parentCommentId,
    content: String(body.content).trim(),
    createdBy: DEMO_USER_ID,
    createdAt: new Date().toISOString()
  }
  db.comments.push(comment)

  return comment
}

const getCommentTree = (db: DemoDatabase, taskId: number): TaskComment[] => {
  const comments = db.comments
    .filter(comment => comment.taskId === taskId)
    .map((comment): TaskComment => ({
      ...comment,
      content: comment.isDeleted ? 'Comentario eliminado' : comment.content,
      author: db.users.find(user => user.id === comment.createdBy),
      replies: []
    }))
  const byId = new Map(comments.map(comment => [comment.id, comment]))

  return comments.filter(comment => {
    const parent = comment.parentCommentId ? byId.get(comment.parentCommentId) : undefined
    parent?.replies.push(comment)

    return !parent
  })
}

const getUserFields = (
  db: DemoDatabase,
  { roleId, name, lastName, email }: Record<string, unknown>
): Partial<User> => ({
  name: String(name),
  lastName: String(lastName ?? ''),
  email: String(email),
  role: db.roles.find(role => role.id === roleId) ?? null
})

const ROUTES: [method: string, pattern: string, handler: Handler][] = [
  [
    'get',
    '/auth/me',
    ({ db }) => {
      const { role, ...user } = findOrFail(db.users, DEMO_USER_ID)

      return { ...user, role: role?.slug, permissions: db.permissions }
    }
  ],

  // Tableros
  ['get', '/boards', ({ db }) => db.boards],
  ['post', '/boards/generate-with-ai', () => ({ boards: DEMO_BOARDS })],
  [
    'put',
    '/boards/reorder',
    ({ db, body }) => {
      const order = body.boardIds as number[]
      db.boards.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
      db.boards.forEach((board, position) => (board.position = position))
    }
  ],
  [
    'post',
    '/boards',
    ({ db, body }) => {
      const board = {
        id: db.nextId++,
        name: String(body.name),
        position: Number(body.position),
        createdAt: new Date().toISOString()
      }
      db.boards.push(board)

      return board
    }
  ],
  [
    'get',
    '/boards/:id',
    ({ db, ids }) => ({
      ...findOrFail(db.boards, ids[0]),
      columns: sortByPosition(db.columns.filter(column => column.boardId === ids[0])).map(column => ({
        ...column,
        tasks: getTasks(db, column.id).map(task => withAssignee(db, task))
      }))
    })
  ],
  ['put', '/boards/:id', ({ db, ids, body }) => Object.assign(findOrFail(db.boards, ids[0]), body)],
  [
    'delete',
    '/boards/:id',
    ({ db, ids }) => {
      db.columns.filter(column => column.boardId === ids[0]).forEach(column => removeColumn(db, column.id))
      removeById(db.boards, ids[0])
    }
  ],

  // Columnas
  ['post', '/boards/:id/columns/generate-with-ai', ({ body }) => ({ columns: getDemoColumns(String(body.prompt)) })],
  [
    'post',
    '/boards/:id/columns',
    ({ db, ids, body }) => {
      const column = {
        id: db.nextId++,
        boardId: ids[0],
        name: String(body.name),
        position: Number(body.position)
      }
      db.columns.push(column)

      return column
    }
  ],
  [
    'put',
    '/columns/reorder',
    ({ db, body }) =>
      (body.items as Pick<BoardColumn, 'id' | 'position'>[]).forEach(({ id, position }) => {
        findOrFail(db.columns, id).position = position
      })
  ],
  ['put', '/columns/:id', ({ db, ids, body }) => Object.assign(findOrFail(db.columns, ids[0]), body)],
  ['delete', '/columns/:id', ({ db, ids }) => removeColumn(db, ids[0])],

  // Tareas
  ['post', '/columns/:id/tasks/generate-with-ai', ({ body }) => ({ tasks: getDemoTasks(String(body.prompt)) })],
  [
    'post',
    '/columns/:id/tasks',
    ({ db, ids, body }) => {
      findOrFail(db.columns, ids[0])
      const task = { ...body, id: db.nextId++, boardColumnId: ids[0] } as Task
      db.tasks.push(task)

      return withAssignee(db, task)
    }
  ],
  // Igual que la API real: además de mover la tarea, renumera las columnas afectadas.
  [
    'put',
    '/tasks/:id/move',
    ({ db, ids: [id], body }) => {
      const task = findOrFail(db.tasks, id)
      const target = findOrFail(db.columns, Number(body.boardColumnId)).id
      const tasks = { [task.boardColumnId]: getTasks(db, task.boardColumnId), [target]: getTasks(db, target) }
      const moved = Object.values(reindexTasks(moveTask(tasks, id, target, Number(body.position)))).flat()
      db.tasks = db.tasks.map(item => moved.find(candidate => candidate.id === item.id) ?? item)

      return withAssignee(db, findOrFail(db.tasks, id))
    }
  ],
  ['put', '/tasks/:id', ({ db, ids, body }) => withAssignee(db, Object.assign(findOrFail(db.tasks, ids[0]), body))],
  ['delete', '/tasks/:id', ({ db, ids }) => removeById(db.tasks, ids[0])],

  // Comentarios
  ['get', '/tasks/:id/comments', ({ db, ids }) => getCommentTree(db, ids[0])],
  ['post', '/tasks/:id/comments', context => addComment(context, context.ids[0])],
  [
    'post',
    '/comments/:id/replies',
    context => addComment(context, findOrFail(context.db.comments, context.ids[0]).taskId, context.ids[0])
  ],
  ['delete', '/comments/:id', ({ db, ids }) => void (findOrFail(db.comments, ids[0]).isDeleted = true)],

  // Notificaciones
  [
    'get',
    '/notifications/me',
    ({ db, params }) =>
      db.notifications.filter(({ isRead }) =>
        params.status === 'read' ? isRead : params.status === 'unread' ? !isRead : true
      )
  ],
  ['put', '/notifications/me/read-all', ({ db }) => db.notifications.forEach(item => (item.isRead = true))],
  ['put', '/notifications/:id/read', ({ db, ids }) => void (findOrFail(db.notifications, ids[0]).isRead = true)],

  // Usuarios, roles y permisos
  ['get', '/users/all', ({ db }) => db.users],
  ['get', '/users/roles/available', ({ db }) => db.roles.filter(role => !role.userId)],
  ['get', '/users/roles/my-roles', ({ db }) => db.roles.filter(role => role.userId)],
  ['get', '/role', ({ db }) => db.roles.filter(role => role.userId || role.slug !== 'admin')],
  [
    'post',
    '/users/roles/create',
    ({ db, body }) => {
      const role = { ...body, id: db.nextId++, userId: DEMO_USER_ID } as Role
      db.roles.push(role)

      return role
    }
  ],
  ['put', '/users/roles/:id', ({ db, ids, body }) => Object.assign(findOrFail(db.roles, ids[0]), body)],
  [
    'delete',
    '/users/roles/:id',
    ({ db, ids }) => {
      removeById(db.roles, ids[0])
      db.users.filter(user => user.role?.id === ids[0]).forEach(user => (user.role = null))
    }
  ],
  [
    'post',
    '/users',
    ({ db, body }) => {
      if (db.users.some(user => user.email === body.email)) throw new DemoHttpError(409, 'El email ya está registrado')
      const user = { id: db.nextId++, ...getUserFields(db, body) } as User
      db.users.push(user)

      return user
    }
  ],
  ['put', '/users/:id', ({ db, ids, body }) => Object.assign(findOrFail(db.users, ids[0]), getUserFields(db, body))],
  [
    'delete',
    '/users/:id',
    ({ db, ids }) => {
      if (ids[0] === DEMO_USER_ID) throw new DemoHttpError(400, 'No podés eliminar tu propio usuario')
      removeById(db.users, ids[0])
      db.tasks.filter(task => task.assignedUserId === ids[0]).forEach(task => (task.assignedUserId = null))
    }
  ],
  ['get', '/permissions', ({ db }) => db.permissions],
  [
    'get',
    '/permissions/role/:id',
    ({ db, ids }) => db.permissions.filter(({ id }) => db.rolePermissions[ids[0]]?.includes(id))
  ],
  [
    'post',
    '/permissions/assign-to-role',
    ({ db, body }) => void (db.rolePermissions[Number(body.roleId)] = body.permissionIds as number[])
  ]
]

const COMPILED_ROUTES = ROUTES.map(([method, pattern, handler]) => ({
  method,
  handler,
  regex: new RegExp(`^${pattern.replaceAll(':id', '(\\d+)')}$`)
}))

/** Resuelve un pedido contra la base en memoria, con las mismas rutas que el backend. */
export const handleDemoRequest = (db: DemoDatabase, { method, path, params = {}, body = {} }: DemoRequest): unknown => {
  for (const route of COMPILED_ROUTES) {
    const match = route.method === method ? path.match(route.regex) : null
    if (match) return route.handler({ db, params, body, ids: match.slice(1).map(Number) })
  }

  throw new DemoHttpError(404, `La demo no implementa ${method.toUpperCase()} ${path}`)
}
