import { useQuery } from '@tanstack/react-query'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Button from '@mui/material/Button'
import Link from 'next/link'
import EmptyState from 'src/components/EmptyState'
import QueryError from 'src/components/QueryError'
import { boardDetailQuery } from 'src/queries/kanban'
import { isNotFound } from 'src/services/http'
import BoardContent from './BoardContent'

const BoardView = ({ boardId }: { boardId: number }) => {
  const { data, error, refetch } = useQuery(boardDetailQuery(boardId))

  // Va primero: otra persona pudo eliminar el tablero que se está mirando.
  if (isNotFound(error) || Number.isNaN(boardId)) {
    return (
      <EmptyState
        icon='tabler:layout-kanban'
        title='Este tablero no existe'
        description='Puede que lo hayan eliminado.'
        action={
          <Button component={Link} href='/kanban' variant='contained'>
            Ver tableros
          </Button>
        }
      />
    )
  }
  if (data) return <BoardContent detail={data} />
  if (error) return <QueryError error={error} onRetry={refetch} />

  return (
    <Stack direction='row' spacing={5} aria-busy='true' aria-label='Cargando tablero' sx={{ overflow: 'hidden' }}>
      {[320, 220, 270].map(height => (
        <Skeleton key={height} variant='rounded' width={300} height={height} sx={{ flexShrink: 0 }} />
      ))}
    </Stack>
  )
}

export default BoardView
