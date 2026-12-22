import type { Permission } from 'src/types'

const HOME_BY_PERMISSION: [permission: string, path: string][] = [
  ['view-dashboard', '/dashboards'],
  ['view-boards', '/kanban'],
  ['view-users', '/settings/users'],
  ['view-roles', '/settings/roles'],
  ['view-permissions', '/settings/permissions']
]

/** Primera página a la que el usuario realmente puede entrar. */
export const getHomeRoute = (permissions: Pick<Permission, 'slug'>[] = []) => {
  const granted = new Set(permissions.map(permission => permission.slug))

  return HOME_BY_PERMISSION.find(([permission]) => granted.has(permission))?.[1] ?? '/dashboards'
}

/** Acepta solo rutas internas, para que `returnUrl` no sirva para redirigir a otro sitio. */
export const getSafeReturnUrl = (returnUrl: unknown): string | null => {
  if (typeof returnUrl !== 'string' || !/^\/[^/\\]/.test(returnUrl)) return null

  return returnUrl
}
