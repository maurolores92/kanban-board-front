import { toDay } from 'src/lib/dates'
import type {
  AppNotification,
  Board,
  BoardColumn,
  Permission,
  Priority,
  Role,
  Task,
  TaskComment,
  User
} from 'src/types'

export type DemoDatabase = {
  nextId: number
  boards: Board[]
  columns: (BoardColumn & { boardId: number })[]
  tasks: Task[]
  comments: Omit<TaskComment, 'replies' | 'author'>[]
  users: User[]
  roles: Role[]
  permissions: Permission[]
  rolePermissions: Record<number, number[]>
  notifications: AppNotification[]
}

export const DEMO_USER_ID = 1

const PERMISSIONS: [slug: string, name: string, type: Permission['type'], resource: string][] = [
  ['view-dashboard', 'Ver panel', 'page', '/dashboards'],
  ['view-settings', 'Ver configuración', 'page', '/settings'],
  ['view-roles', 'Ver roles', 'page', '/settings/roles'],
  ['view-users', 'Ver usuarios', 'page', '/settings/users'],
  ['view-permissions', 'Ver permisos', 'page', '/settings/permissions'],
  ['view-boards', 'Ver tableros', 'action', 'boards'],
  ['create-boards', 'Crear tableros', 'action', 'boards'],
  ['edit-boards', 'Editar tableros', 'action', 'boards'],
  ['delete-boards', 'Eliminar tableros', 'action', 'boards'],
  ['create-columns', 'Crear columnas', 'action', 'columns'],
  ['edit-columns', 'Editar columnas', 'action', 'columns'],
  ['delete-columns', 'Eliminar columnas', 'action', 'columns'],
  ['reorder-columns', 'Ordenar columnas', 'action', 'columns'],
  ['create-tasks', 'Crear tareas', 'action', 'tasks'],
  ['edit-tasks', 'Editar tareas', 'action', 'tasks'],
  ['delete-tasks', 'Eliminar tareas', 'action', 'tasks'],
  ['move-tasks', 'Mover tareas', 'action', 'tasks'],
  ['assign-tasks', 'Asignar tareas', 'action', 'tasks'],
  ['create-users', 'Crear usuarios', 'action', 'users'],
  ['edit-users', 'Editar usuarios', 'action', 'users'],
  ['delete-users', 'Eliminar usuarios', 'action', 'users'],
  ['create-roles', 'Crear roles', 'action', 'roles'],
  ['edit-roles', 'Editar roles', 'action', 'roles'],
  ['delete-roles', 'Eliminar roles', 'action', 'roles'],
  ['assign-permissions', 'Asignar permisos', 'action', 'roles']
]

type SeedTask = [
  name: string,
  description: string,
  assignedUserId: number | null,
  priority?: Priority | null,
  /** Días hasta el vencimiento; negativo si ya pasó. */
  dueIn?: number
]
type SeedBoard = { name: string; daysAgo: number; columns: [name: string, tasks: SeedTask[]][] }

const BOARDS: SeedBoard[] = [
  {
    name: 'Lanzamiento tienda online',
    daysAgo: 34,
    columns: [
      [
        'Pendiente',
        [
          [
            'Integrar medios de pago',
            'Tarjeta y transferencia. Contemplar pagos rechazados y reintentos.',
            2,
            'high',
            5
          ],
          ['Configurar analítica de conversión', 'Eventos de producto visto, carrito e inicio de compra.', null, 'low'],
          ['Textos legales y cambios', 'Términos, privacidad y política de devoluciones.', 4, 'medium', 12]
        ]
      ],
      [
        'En progreso',
        [
          [
            'Carrito persistente',
            'Mantener el carrito al cerrar sesión y combinarlo al volver a ingresar.',
            1,
            'high',
            -1
          ],
          ['Ficha de producto', 'Galería, variantes y stock en tiempo real.', 3, 'medium', 3]
        ]
      ],
      [
        'En revisión',
        [
          [
            'Buscador con filtros',
            'Filtrar por categoría, precio y disponibilidad. Falta validar en móvil.',
            2,
            'medium',
            1
          ]
        ]
      ],
      [
        'Terminado',
        [
          ['Diseño del sistema visual', 'Paleta, tipografía y componentes base aprobados.', 3, null, -10],
          ['Estructura del catálogo', 'Categorías y atributos cargados.', 1],
          ['Entorno de pruebas', '', 4]
        ]
      ]
    ]
  },
  {
    name: 'App de reservas',
    daysAgo: 18,
    columns: [
      [
        'Ideas',
        [
          ['Lista de espera', 'Avisar automáticamente cuando se libera un turno.', null],
          ['Reservas recurrentes', '', null]
        ]
      ],
      [
        'En desarrollo',
        [
          ['Calendario semanal', 'Vista por profesional con bloques de 30 minutos.', 1, 'high', 4],
          ['Recordatorios por email', 'Envío 24 horas antes, con enlace para cancelar.', 4, 'medium', 9]
        ]
      ],
      ['Listo', [['Registro de clientes', 'Alta con validación de email.', 2]]]
    ]
  },
  {
    name: 'Soporte interno',
    daysAgo: 6,
    columns: [
      [
        'Nuevo',
        [['Alta de usuarios de ventas', 'Crear cuentas para tres personas que ingresan el lunes.', 1, 'high', 2]]
      ],
      ['En curso', [['Migrar documentación', 'Pasar los manuales al nuevo repositorio.', 3]]],
      ['Resuelto', [['Renovar certificado SSL', '', 4]]]
    ]
  }
]

const daysAgo = (days: number, now: number) => new Date(now - days * 86_400_000).toISOString()

export const createSeed = (now = Date.now()): DemoDatabase => {
  let id = 100
  const nextId = () => ++id

  const roles: Role[] = [
    { id: 1, name: 'Admin', slug: 'admin', color: '#7367F0', userId: null },
    { id: 2, name: 'Colaborador', slug: 'colaborador', color: '#1E9E5A', userId: null },
    { id: 3, name: 'Diseño', slug: 'diseno', color: '#BE185D', userId: DEMO_USER_ID }
  ]
  const users: User[] = [
    { id: 1, name: 'Invitado', lastName: 'Demo', email: 'invitado@demo.test', isAdmin: true, role: roles[0] },
    { id: 2, name: 'Lucía', lastName: 'Fernández', email: 'lucia@demo.test', role: roles[1] },
    { id: 3, name: 'José', lastName: 'Martínez', email: 'jose@demo.test', role: roles[2] },
    { id: 4, name: 'Ana', lastName: 'Suárez', email: 'ana@demo.test', role: roles[1] }
  ]
  const permissions: Permission[] = PERMISSIONS.map(([slug, name, type, resource], index) => ({
    id: index + 1,
    slug,
    name,
    type,
    resource,
    description: `Permite ${name.charAt(0).toLowerCase()}${name.slice(1)}`
  }))
  const collaborator = ['view-dashboard', 'view-boards', 'create-tasks', 'edit-tasks', 'move-tasks', 'assign-tasks']

  const boards: Board[] = []
  const columns: DemoDatabase['columns'] = []
  const tasks: Task[] = []

  BOARDS.forEach((seed, boardIndex) => {
    const boardId = boardIndex + 1
    boards.push({ id: boardId, name: seed.name, position: boardIndex, createdAt: daysAgo(seed.daysAgo, now) })

    seed.columns.forEach(([name, seedTasks], columnIndex) => {
      const columnId = nextId()
      columns.push({ id: columnId, boardId, name, position: columnIndex })
      seedTasks.forEach(([taskName, description, assignedUserId, priority = null, dueIn], position) =>
        tasks.push({
          id: nextId(),
          name: taskName,
          description,
          assignedUserId,
          priority,
          dueDate: dueIn === undefined ? null : toDay(new Date(now + dueIn * 86_400_000)),
          position,
          boardColumnId: columnId
        })
      )
    })
  })

  const cart = tasks.find(task => task.name === 'Carrito persistente')!
  const commentId = nextId()

  return {
    boards,
    columns,
    tasks,
    users,
    roles,
    permissions,
    rolePermissions: {
      1: permissions.map(permission => permission.id),
      2: permissions.filter(({ slug }) => collaborator.includes(slug)).map(permission => permission.id),
      3: permissions.filter(({ slug }) => collaborator.includes(slug)).map(permission => permission.id)
    },
    comments: [
      {
        id: commentId,
        taskId: cart.id,
        content: '@Invitado Demo, ¿qué hacemos si el producto ya no tiene stock al volver?',
        createdBy: 2,
        createdAt: daysAgo(1, now)
      },
      {
        id: nextId(),
        taskId: cart.id,
        parentCommentId: commentId,
        content: 'Yo lo dejaría en el carrito, marcado como no disponible.',
        createdBy: 3,
        createdAt: daysAgo(0.8, now)
      }
    ],
    notifications: [
      {
        id: nextId(),
        type: 'mention',
        title: 'Lucía Fernández te mencionó',
        message: '¿Qué hacemos si el producto ya no tiene stock al volver?',
        isRead: false,
        createdAt: daysAgo(1, now),
        data: { boardId: 1, taskId: cart.id, taskName: cart.name }
      },
      {
        id: nextId(),
        type: 'task_assigned',
        title: 'Te asignaron una tarea',
        message: 'Alta de usuarios de ventas',
        isRead: false,
        createdAt: daysAgo(2, now),
        data: { boardId: 3, taskId: tasks.find(task => task.name.startsWith('Alta de usuarios'))!.id }
      },
      {
        id: nextId(),
        type: 'task_assigned',
        title: 'Te asignaron una tarea',
        message: 'Calendario semanal',
        isRead: true,
        createdAt: daysAgo(5, now),
        data: { boardId: 2, taskId: tasks.find(task => task.name === 'Calendario semanal')!.id }
      }
    ],
    nextId: id + 1
  }
}
