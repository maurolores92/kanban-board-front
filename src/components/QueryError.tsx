import Button from '@mui/material/Button'
import EmptyState from 'src/components/EmptyState'
import { getErrorMessage } from 'src/services/http'

const QueryError = ({ error, onRetry }: { error: unknown; onRetry: () => unknown }) => (
  <EmptyState
    icon='tabler:cloud-off'
    title='No pudimos cargar la información'
    description={getErrorMessage(error, 'Revisá tu conexión e intentá de nuevo.')}
    action={
      <Button variant='contained' onClick={() => onRetry()}>
        Reintentar
      </Button>
    }
  />
)

export default QueryError
