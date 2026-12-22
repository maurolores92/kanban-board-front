import type { NavGroup, NavLink, VerticalNavItemsType } from 'src/@core/layouts/types'

type WithPermission<T> = T & { permission: string }
type NavItem =
  WithPermission<NavLink> | (WithPermission<Omit<NavGroup, 'children'>> & { children: WithPermission<NavLink>[] })

const NAV_ITEMS: NavItem[] = [
  { title: 'Panel', icon: 'tabler:smart-home', path: '/dashboards', permission: 'view-dashboard' },
  { title: 'Tableros', icon: 'tabler:layout-kanban', path: '/kanban', permission: 'view-boards' },
  {
    title: 'Configuración',
    icon: 'tabler:settings',
    permission: 'view-settings',
    children: [
      { title: 'Usuarios', icon: 'tabler:users', path: '/settings/users', permission: 'view-users' },
      { title: 'Roles', icon: 'tabler:shield-lock', path: '/settings/roles', permission: 'view-roles' },
      { title: 'Permisos', icon: 'tabler:key', path: '/settings/permissions', permission: 'view-permissions' }
    ]
  }
]

/** Ítems del menú que el usuario puede ver. Un grupo sin hijos visibles no se muestra. */
export const getNavItems = (can: (permission: string) => boolean): VerticalNavItemsType =>
  NAV_ITEMS.filter(item => can(item.permission)).flatMap((item): VerticalNavItemsType => {
    if (!('children' in item)) return [item]
    const children = item.children.filter(child => can(child.permission))

    return children.length ? [{ ...item, children }] : []
  })
