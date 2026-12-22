import { closestCenter, DndContext, type DragEndEvent } from '@dnd-kit/core'
import { arrayMove, rectSortingStrategy, SortableContext } from '@dnd-kit/sortable'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Skeleton from '@mui/material/Skeleton'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/router'
import { useState } from 'react'
import toast from 'react-hot-toast'
import Icon from 'src/@core/components/icon'
import Can from 'src/components/Can'
import ConfirmDialog from 'src/components/ConfirmDialog'
import EmptyState from 'src/components/EmptyState'
import NameDialog from 'src/components/NameDialog'
import PageHeader from 'src/components/PageHeader'
import QueryError from 'src/components/QueryError'
import SuggestDialog from 'src/components/SuggestDialog'
import { useDragSensors } from 'src/hooks/useDragSensors'
import { usePermission } from 'src/hooks/usePermission'
import { useToastMutation } from 'src/hooks/useToastMutation'
import { getNextPosition } from 'src/lib/board'
import { boardsQuery } from 'src/queries/kanban'
import { boardsApi } from 'src/services/kanban'
import type { Board } from 'src/types'
import BoardCard from './BoardCard'

const GRID = { display: 'grid', gap: 5, gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }

type DialogState = { type: 'create' } | { type: 'suggest' } | { type: 'rename' | 'delete'; board: Board } | null

const BoardsView = () => {
  const router = useRouter()
  const queryClient = useQueryClient()
  const can = usePermission()
  const sensors = useDragSensors()
  const [dialog, setDialog] = useState<DialogState>(null)
  const { data: boards = [], isPending, error, refetch } = useQuery(boardsQuery())

  const closeDialog = () => setDialog(null)
  const refreshAndClose = async () => {
    await queryClient.invalidateQueries({ queryKey: boardsQuery().queryKey, exact: true })
    closeDialog()
  }

  const create = useToastMutation({
    mutationFn: (name: string) => boardsApi.create(name, getNextPosition(boards)),
    onSuccess: async board => {
      await refreshAndClose()
      await router.push(`/kanban/boards/${board.id}`)
    },
    errorMessage: 'No se pudo crear el tablero'
  })
  const createMany = useToastMutation({
    mutationFn: (names: string[]) => boardsApi.createMany(names, getNextPosition(boards)),
    onSuccess: refreshAndClose,
    // Si falla a mitad de camino, algunos ya se crearon.
    onError: refreshAndClose,
    successMessage: created => `Tableros creados: ${created.length}`,
    errorMessage: 'No se pudieron crear todos los tableros'
  })
  const rename = useToastMutation({
    mutationFn: ({ id, name }: Pick<Board, 'id' | 'name'>) => boardsApi.rename(id, name),
    onSuccess: async (_, { id }) => {
      await queryClient.invalidateQueries({ queryKey: ['boards', id] })
      await refreshAndClose()
    },
    successMessage: 'Tablero actualizado',
    errorMessage: 'No se pudo actualizar el tablero'
  })
  const remove = useToastMutation({
    mutationFn: boardsApi.remove,
    onSuccess: async (_, id) => {
      queryClient.removeQueries({ queryKey: ['boards', id] })
      await refreshAndClose()
    },
    successMessage: 'Tablero eliminado',
    errorMessage: 'No se pudo eliminar el tablero'
  })

  const handleDragEnd = async ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    const { queryKey } = boardsQuery()
    const next = arrayMove(
      boards,
      boards.findIndex(({ id }) => id === active.id),
      boards.findIndex(({ id }) => id === over.id)
    )

    await queryClient.cancelQueries({ queryKey, exact: true })
    queryClient.setQueryData(queryKey, next)
    try {
      await boardsApi.reorder(next.map(({ id }) => id))
    } catch {
      queryClient.setQueryData(queryKey, boards)
      toast.error('No se pudo guardar el orden de los tableros')
    }
  }

  const actions = (
    <Can permission='create-boards'>
      <Button
        variant='tonal'
        startIcon={<Icon icon='tabler:sparkles' />}
        onClick={() => setDialog({ type: 'suggest' })}
      >
        Generar con IA
      </Button>
      <Button variant='contained' startIcon={<Icon icon='tabler:plus' />} onClick={() => setDialog({ type: 'create' })}>
        Nuevo tablero
      </Button>
    </Can>
  )

  const renderContent = () => {
    if (error) return <QueryError error={error} onRetry={refetch} />
    if (isPending) {
      return (
        <Box sx={GRID} aria-busy='true' aria-label='Cargando tableros'>
          {[1, 2, 3].map(key => (
            <Skeleton key={key} variant='rounded' height={136} />
          ))}
        </Box>
      )
    }
    if (!boards.length) {
      return (
        <EmptyState
          icon='tabler:layout-kanban'
          title='Todavía no hay tableros'
          description='Creá el primero para empezar a organizar el trabajo.'
        />
      )
    }

    return (
      <DndContext id='boards' sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={boards} strategy={rectSortingStrategy} disabled={!can('edit-boards')}>
          <Box component='ul' sx={{ ...GRID, p: 0, m: 0, listStyle: 'none' }}>
            {boards.map(board => (
              <BoardCard
                key={board.id}
                board={board}
                onRename={() => setDialog({ type: 'rename', board })}
                onDelete={() => setDialog({ type: 'delete', board })}
              />
            ))}
          </Box>
        </SortableContext>
      </DndContext>
    )
  }

  return (
    <>
      <PageHeader title='Tableros' subtitle='Todos los proyectos de tu equipo en un solo lugar.' actions={actions} />
      {renderContent()}

      {dialog?.type === 'create' && (
        <NameDialog
          title='Nuevo tablero'
          placeholder='Ej.: Lanzamiento de la web'
          loading={create.isPending}
          onSubmit={create.mutate}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'suggest' && (
        <SuggestDialog
          title='Generar tableros con IA'
          placeholder='Ej.: Tableros para una agencia de marketing'
          loading={createMany.isPending}
          suggest={async prompt => (await boardsApi.suggest(prompt)).map(name => ({ name }))}
          onCreate={selected => createMany.mutate(selected.map(({ name }) => name))}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'rename' && (
        <NameDialog
          title='Cambiar nombre'
          initialName={dialog.board.name}
          loading={rename.isPending}
          onSubmit={name => rename.mutate({ id: dialog.board.id, name })}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'delete' && (
        <ConfirmDialog
          title='¿Eliminar el tablero?'
          description={`Se va a eliminar "${dialog.board.name}" con sus columnas y tareas. No se puede deshacer.`}
          loading={remove.isPending}
          onConfirm={() => remove.mutate(dialog.board.id)}
          onClose={closeDialog}
        />
      )}
    </>
  )
}

export default BoardsView
