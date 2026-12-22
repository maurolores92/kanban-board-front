import { useQueryClient } from '@tanstack/react-query'
import ConfirmDialog from 'src/components/ConfirmDialog'
import NameDialog from 'src/components/NameDialog'
import SuggestDialog from 'src/components/SuggestDialog'
import { useToastMutation } from 'src/hooks/useToastMutation'
import { getNextPosition } from 'src/lib/board'
import { boardDetailQuery } from 'src/queries/kanban'
import { columnsApi, tasksApi, type TaskInput } from 'src/services/kanban'
import type { BoardColumn, BoardDetail, TaskSuggestion, User } from 'src/types'
import CreateTaskDialog from './CreateTaskDialog'

export type BoardDialog =
  | { type: 'create-column' | 'suggest-columns' }
  | { type: 'rename-column' | 'delete-column' | 'create-task' | 'suggest-tasks'; column: BoardColumn }

type Props = { detail: BoardDetail; dialog: BoardDialog | null; users: User[]; onClose: () => void }

const BoardDialogs = ({ detail: { board, columns, tasks }, dialog, users, onClose }: Props) => {
  const queryClient = useQueryClient()
  const finish = async () => {
    await queryClient.invalidateQueries({ queryKey: boardDetailQuery(board.id).queryKey })
    onClose()
  }

  const createColumn = useToastMutation({
    mutationFn: (name: string) => columnsApi.create(board.id, name, getNextPosition(columns)),
    onSuccess: finish,
    errorMessage: 'No se pudo crear la columna'
  })
  const createColumns = useToastMutation({
    mutationFn: (names: string[]) => columnsApi.createMany(board.id, names, getNextPosition(columns)),
    onSuccess: finish,
    onError: finish,
    successMessage: created => `Columnas creadas: ${created.length}`,
    errorMessage: 'No se pudieron crear todas las columnas'
  })
  const renameColumn = useToastMutation({
    mutationFn: ({ id, name }: Pick<BoardColumn, 'id' | 'name'>) => columnsApi.rename(id, name),
    onSuccess: finish,
    errorMessage: 'No se pudo cambiar el nombre'
  })
  const deleteColumn = useToastMutation({
    mutationFn: columnsApi.remove,
    onSuccess: finish,
    successMessage: 'Columna eliminada',
    errorMessage: 'No se pudo eliminar la columna'
  })
  const createTask = useToastMutation({
    mutationFn: ({ columnId, input }: { columnId: number; input: TaskInput }) =>
      tasksApi.create(columnId, input, getNextPosition(tasks[columnId] ?? [])),
    onSuccess: finish,
    errorMessage: 'No se pudo crear la tarea'
  })
  const createTasks = useToastMutation({
    mutationFn: ({ columnId, items }: { columnId: number; items: TaskSuggestion[] }) =>
      tasksApi.createMany(columnId, items, getNextPosition(tasks[columnId] ?? [])),
    onSuccess: finish,
    onError: finish,
    successMessage: created => `Tareas creadas: ${created.length}`,
    errorMessage: 'No se pudieron crear todas las tareas'
  })

  switch (dialog?.type) {
    case 'create-column':
      return (
        <NameDialog
          title='Nueva columna'
          placeholder='Ej.: En progreso'
          loading={createColumn.isPending}
          onSubmit={createColumn.mutate}
          onClose={onClose}
        />
      )
    case 'suggest-columns':
      return (
        <SuggestDialog
          title='Generar columnas con IA'
          placeholder='Ej.: Etapas para un proceso de ventas'
          loading={createColumns.isPending}
          suggest={async prompt => (await columnsApi.suggest(board.id, prompt)).map(name => ({ name }))}
          onCreate={items => createColumns.mutate(items.map(({ name }) => name))}
          onClose={onClose}
        />
      )
    case 'rename-column':
      return (
        <NameDialog
          title='Cambiar nombre'
          initialName={dialog.column.name}
          loading={renameColumn.isPending}
          onSubmit={name => renameColumn.mutate({ id: dialog.column.id, name })}
          onClose={onClose}
        />
      )
    case 'delete-column':
      return (
        <ConfirmDialog
          title='¿Eliminar la columna?'
          description={`Se va a eliminar "${dialog.column.name}" con todas sus tareas (${tasks[dialog.column.id]?.length ?? 0}). No se puede deshacer.`}
          loading={deleteColumn.isPending}
          onConfirm={() => deleteColumn.mutate(dialog.column.id)}
          onClose={onClose}
        />
      )
    case 'create-task':
      return (
        <CreateTaskDialog
          columnName={dialog.column.name}
          users={users}
          loading={createTask.isPending}
          onSubmit={input => createTask.mutate({ columnId: dialog.column.id, input })}
          onClose={onClose}
        />
      )
    case 'suggest-tasks':
      return (
        <SuggestDialog
          title={`Generar tareas en "${dialog.column.name}"`}
          placeholder='Ej.: Tareas para lanzar un blog'
          loading={createTasks.isPending}
          suggest={prompt => tasksApi.suggest(dialog.column.id, prompt)}
          onCreate={items => createTasks.mutate({ columnId: dialog.column.id, items })}
          onClose={onClose}
        />
      )
    default:
      return null
  }
}

export default BoardDialogs
