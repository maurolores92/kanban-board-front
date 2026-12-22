import type { ChipProps } from '@mui/material/Chip'
import type { Priority } from 'src/types'

export const PRIORITIES: Record<Priority, { label: string; color: ChipProps['color'] }> = {
  high: { label: 'Alta', color: 'error' },
  medium: { label: 'Media', color: 'warning' },
  low: { label: 'Baja', color: 'info' }
}
