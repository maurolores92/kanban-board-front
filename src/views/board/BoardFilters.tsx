import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import InputAdornment from '@mui/material/InputAdornment'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import CustomTextField from 'src/@core/components/mui/text-field'
import { hasActiveFilters, type TaskFilters } from 'src/lib/board'
import { getFullName } from 'src/lib/people'
import type { User } from 'src/types'

type Props = {
  filters: TaskFilters
  users: User[]
  onChange: (filters: TaskFilters) => void
  onClear: () => void
}

const parseAssignee = (value: string): TaskFilters['assigneeId'] => {
  if (value === 'all') return null

  return value === 'unassigned' ? value : Number(value)
}

const BoardFilters = ({ filters, users, onChange, onClear }: Props) => (
  <Box role='search' sx={{ mb: 5, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 3 }}>
    <CustomTextField
      fullWidth
      type='search'
      placeholder='Buscar tareas'
      value={filters.search}
      onChange={event => onChange({ ...filters, search: event.target.value })}
      sx={{ width: { xs: '100%', sm: 260 } }}
      slotProps={{
        htmlInput: { 'aria-label': 'Buscar tareas' },
        input: {
          startAdornment: (
            <InputAdornment position='start'>
              <Icon icon='tabler:search' fontSize='1.125rem' />
            </InputAdornment>
          )
        }
      }}
    />
    <CustomTextField
      fullWidth
      select
      value={String(filters.assigneeId ?? 'all')}
      onChange={event => onChange({ ...filters, assigneeId: parseAssignee(event.target.value) })}
      sx={{ width: { xs: '100%', sm: 220 } }}
      slotProps={{ select: { SelectDisplayProps: { 'aria-label': 'Filtrar por persona' } } }}
    >
      <MenuItem value='all'>Todas las personas</MenuItem>
      <MenuItem value='unassigned'>Sin asignar</MenuItem>
      {users.map(user => (
        <MenuItem key={user.id} value={String(user.id)}>
          {getFullName(user)}
        </MenuItem>
      ))}
    </CustomTextField>
    {hasActiveFilters(filters) && (
      <>
        <Button size='small' onClick={onClear}>
          Limpiar filtros
        </Button>
        <Typography variant='body2' sx={{ color: 'text.secondary' }}>
          Quitá los filtros para mover tareas.
        </Typography>
      </>
    )}
  </Box>
)

export default BoardFilters
