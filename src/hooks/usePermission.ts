import { useCallback, useMemo } from 'react'
import { useAuth } from 'src/context/AuthContext'

/** Devuelve una función que indica si el usuario actual tiene un permiso. */
export const usePermission = () => {
  const { user } = useAuth()
  const granted = useMemo(() => new Set(user?.permissions?.map(({ slug }) => slug)), [user])

  return useCallback((permission: string) => granted.has(permission), [granted])
}
