import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControlLabel from '@mui/material/FormControlLabel'
import FormGroup from '@mui/material/FormGroup'
import FormLabel from '@mui/material/FormLabel'
import { useState } from 'react'
import type { Permission } from 'src/types'
import type { RoleWithPermissions } from './PermissionsView'

const GROUPS: [type: Permission['type'], label: string][] = [
  ['page', 'Páginas'],
  ['component', 'Componentes'],
  ['action', 'Acciones']
]

type Props = {
  role: RoleWithPermissions
  permissions: Permission[]
  loading: boolean
  onSubmit: (permissionIds: number[]) => void
  onClose: () => void
}

const PermissionsDialog = ({ role, permissions, loading, onSubmit, onClose }: Props) => {
  const [granted, setGranted] = useState(() => new Set(role.permissionIds))

  const toggle = (id: number) =>
    setGranted(current => {
      const next = new Set(current)
      if (!next.delete(id)) next.add(id)

      return next
    })

  return (
    <Dialog open fullWidth maxWidth='md' onClose={onClose} aria-labelledby='permissions-dialog-title'>
      <DialogTitle id='permissions-dialog-title'>Permisos de {role.name}</DialogTitle>
      <DialogContent>
        {GROUPS.map(([type, label]) => {
          const items = permissions.filter(permission => permission.type === type)
          if (!items.length) return null

          return (
            <Box key={type} component='fieldset' sx={{ m: 0, mb: 5, p: 0, border: 0 }}>
              <FormLabel component='legend' sx={{ mb: 1, fontWeight: 600 }}>
                {label}
              </FormLabel>
              <FormGroup sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
                {items.map(({ id, name }) => (
                  <FormControlLabel
                    key={id}
                    label={name}
                    control={<Checkbox checked={granted.has(id)} onChange={() => toggle(id)} />}
                  />
                ))}
              </FormGroup>
            </Box>
          )
        })}
      </DialogContent>
      <DialogActions>
        <Button color='secondary' onClick={onClose}>
          Cancelar
        </Button>
        <Button variant='contained' loading={loading} onClick={() => onSubmit([...granted])}>
          Guardar
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default PermissionsDialog
