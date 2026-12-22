import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import CardHeader from '@mui/material/CardHeader'
import LinearProgress from '@mui/material/LinearProgress'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import { useQueries, useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import Icon from 'src/@core/components/icon'
import EmptyState from 'src/components/EmptyState'
import PageHeader from 'src/components/PageHeader'
import QueryError from 'src/components/QueryError'
import { useAuth } from 'src/context/AuthContext'
import { getBoardProgress } from 'src/lib/board'
import { getWorkSummary } from 'src/lib/dashboard'
import { boardDetailQuery, boardsQuery } from 'src/queries/kanban'

const DashboardView = () => {
  const { user } = useAuth()
  const boards = useQuery(boardsQuery())
  const { details, loading, failed } = useQueries({
    queries: (boards.data ?? []).map(({ id }) => boardDetailQuery(id)),
    combine: results => ({
      details: results.flatMap(({ data }) => data ?? []),
      loading: results.some(({ isPending }) => isPending),
      failed: results.some(({ isError }) => isError)
    })
  })

  if (boards.error) return <QueryError error={boards.error} onRetry={boards.refetch} />
  if (boards.isPending || loading) {
    return <Skeleton variant='rounded' height={320} aria-label='Cargando panel' />
  }

  const header = <PageHeader title={`Hola, ${user?.name}`} subtitle='Así viene el trabajo de tu equipo.' />
  if (!boards.data.length) {
    return (
      <>
        {header}
        <EmptyState
          icon='tabler:layout-kanban'
          title='Todavía no hay tableros'
          description='Cuando crees el primero vas a ver acá su avance.'
          action={
            <Button component={Link} href='/kanban' variant='contained'>
              Ir a tableros
            </Button>
          }
        />
      </>
    )
  }

  const summary = getWorkSummary(details, user?.id)
  const stats = [
    { label: 'Tareas en total', value: summary.total, icon: 'tabler:checklist', color: 'primary.main' },
    { label: 'Pendientes', value: summary.pending, icon: 'tabler:clock', color: 'warning.main' },
    { label: 'Terminadas', value: summary.done, icon: 'tabler:circle-check', color: 'success.main' },
    { label: 'Sin asignar', value: summary.unassigned, icon: 'tabler:user-question', color: 'error.main' }
  ]

  return (
    <>
      {header}
      {failed && (
        <Typography sx={{ mb: 4, color: 'warning.main' }}>
          No pudimos cargar todos los tableros: los totales están incompletos.
        </Typography>
      )}
      <Box sx={{ mb: 5, display: 'grid', gap: 5, gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))' }}>
        {stats.map(({ label, value, icon, color }) => (
          <Card key={label} sx={{ p: 5, display: 'flex', alignItems: 'center', gap: 4 }}>
            <Box sx={{ display: 'flex', color }}>
              <Icon icon={icon} fontSize='1.75rem' />
            </Box>
            <div>
              <Typography variant='h4' component='p' sx={{ fontWeight: 600 }}>
                {value}
              </Typography>
              <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                {label}
              </Typography>
            </div>
          </Card>
        ))}
      </Box>

      <Box sx={{ display: 'grid', gap: 5, alignItems: 'start', gridTemplateColumns: { md: '1fr 1fr' } }}>
        <Card>
          <CardHeader title='Avance por tablero' slotProps={{ title: { component: 'h2' } }} />
          {details.map(({ board, ...detail }) => {
            const { done, total, percentage } = getBoardProgress(detail)

            return (
              <CardActionArea
                key={board.id}
                component={Link}
                href={`/kanban/boards/${board.id}`}
                sx={{ px: 6, py: 3.5, display: 'block' }}
              >
                <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', gap: 3 }}>
                  <Typography noWrap sx={{ fontWeight: 500 }}>
                    {board.name}
                  </Typography>
                  <Typography variant='body2' sx={{ flexShrink: 0, color: 'text.secondary' }}>
                    {done} de {total}
                  </Typography>
                </Box>
                <LinearProgress
                  variant='determinate'
                  color='success'
                  value={percentage}
                  aria-label={`Avance de ${board.name}`}
                  sx={{ height: 6, borderRadius: 3 }}
                />
              </CardActionArea>
            )
          })}
          <Box sx={{ pb: 3 }} />
        </Card>

        <Card>
          <CardHeader title='Tus tareas pendientes' slotProps={{ title: { component: 'h2' } }} />
          {summary.mine.length ? (
            <List sx={{ pt: 0 }}>
              {summary.mine.map(({ task, boardId, boardName, columnName }) => (
                <ListItem key={task.id} disablePadding>
                  <ListItemButton component={Link} href={`/kanban/boards/${boardId}?taskId=${task.id}`} sx={{ px: 6 }}>
                    <ListItemText primary={task.name} secondary={`${boardName} · ${columnName}`} />
                  </ListItemButton>
                </ListItem>
              ))}
            </List>
          ) : (
            <Typography sx={{ px: 6, pb: 6, color: 'text.secondary' }}>No tenés tareas pendientes.</Typography>
          )}
        </Card>
      </Box>
    </>
  )
}

export default DashboardView
