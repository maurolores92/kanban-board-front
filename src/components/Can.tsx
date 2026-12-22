import type { ReactNode } from 'react'
import { usePermission } from 'src/hooks/usePermission'

/** Muestra su contenido solo si el usuario tiene el permiso. */
const Can = ({ permission, children }: { permission: string; children: ReactNode }) =>
  usePermission()(permission) ? children : null

export default Can
