import { queryOptions } from '@tanstack/react-query'
import { permissionsApi, rolesApi } from 'src/services/account'

export const rolesQuery = () =>
  queryOptions({
    queryKey: ['roles', 'all'],
    queryFn: async () => (await Promise.all([rolesApi.global(), rolesApi.custom()])).flat()
  })

export const memberRolesQuery = () => queryOptions({ queryKey: ['roles', 'members'], queryFn: rolesApi.forMembers })

export const permissionMatrixQuery = () =>
  queryOptions({
    queryKey: ['roles', 'permissions'],
    queryFn: async () => {
      const [roles, permissions] = await Promise.all([rolesApi.forMembers(), permissionsApi.list()])
      const granted = await Promise.all(roles.map(({ id }) => permissionsApi.byRole(id)))

      return {
        permissions,
        roles: roles.map((role, index) => ({ ...role, permissionIds: granted[index].map(({ id }) => id) }))
      }
    }
  })
