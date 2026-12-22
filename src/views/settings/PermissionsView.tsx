import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Skeleton from '@mui/material/Skeleton'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import Can from 'src/components/Can'
import DataTable from 'src/components/DataTable'
import PageHeader from 'src/components/PageHeader'
import QueryError from 'src/components/QueryError'
import { useToastMutation } from 'src/hooks/useToastMutation'
import { permissionMatrixQuery } from 'src/queries/access'
import { permissionsApi } from 'src/services/account'
import type { Role } from 'src/types'
import PermissionsDialog from './PermissionsDialog'
import RoleChip from './RoleChip'

export type RoleWithPermissions = Role & { permissionIds: number[] }

const PermissionsView = () => {
  const queryClient = useQueryClient()
  const [selected, setSelected] = useState<RoleWithPermissions | null>(null)
  const { data, error, refetch } = useQuery(permissionMatrixQuery())

  const assign = useToastMutation({
    mutationFn: ({ roleId, permissionIds }: { roleId: number; permissionIds: number[] }) =>
      permissionsApi.assign(roleId, permissionIds),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: permissionMatrixQuery().queryKey })
      setSelected(null)
    },
    successMessage: 'Permisos actualizados',
    errorMessage: 'No se pudieron actualizar los permisos'
  })

  if (error) return <QueryError error={error} onRetry={refetch} />
  if (!data) return <Skeleton variant='rounded' height={320} aria-label='Cargando permisos' />

  return (
    <>
      <PageHeader title='Permisos' subtitle='Definí qué puede ver y hacer cada rol.' />
      <DataTable
        label='Permisos por rol'
        rows={data.roles}
        emptyText='Todavía no hay roles'
        columns={[
          { header: 'Rol', render: role => <RoleChip role={role} /> },
          {
            header: 'Permisos activos',
            render: ({ permissionIds }) => `${permissionIds.length} de ${data.permissions.length}`
          },
          {
            header: 'Acciones',
            align: 'right',
            render: role =>
              // Los roles globales son iguales para todos los equipos.
              role.userId ? (
                <Can permission='assign-permissions'>
                  <Button size='small' variant='tonal' onClick={() => setSelected(role)}>
                    Editar permisos
                  </Button>
                </Can>
              ) : (
                <Chip size='small' variant='outlined' color='primary' label='Global' />
              )
          }
        ]}
      />
      {selected && (
        <PermissionsDialog
          role={selected}
          permissions={data.permissions}
          loading={assign.isPending}
          onSubmit={permissionIds => assign.mutate({ roleId: selected.id, permissionIds })}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  )
}

export default PermissionsView
