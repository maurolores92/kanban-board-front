import type { ReactNode } from 'react'
import EmptyState from 'src/components/EmptyState'
import { usePermission } from 'src/hooks/usePermission'

const PermissionGuard = ({ permission, children }: { permission?: string; children: ReactNode }) => {
  const can = usePermission()
  if (!permission || can(permission)) return children

  return (
    <EmptyState
      icon='tabler:lock'
      title='No tenés acceso a esta sección'
      description='Pedile a un administrador que habilite el permiso para tu rol.'
    />
  )
}

export default PermissionGuard
