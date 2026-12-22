import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import Icon from 'src/@core/components/icon'
import ActionsMenu from 'src/components/ActionsMenu'
import Can from 'src/components/Can'
import ConfirmDialog from 'src/components/ConfirmDialog'
import DataTable from 'src/components/DataTable'
import PageHeader from 'src/components/PageHeader'
import QueryError from 'src/components/QueryError'
import { usePermission } from 'src/hooks/usePermission'
import { useToastMutation } from 'src/hooks/useToastMutation'
import { rolesQuery } from 'src/queries/access'
import { rolesApi, type RoleInput } from 'src/services/account'
import type { Role } from 'src/types'
import RoleChip from './RoleChip'
import RoleDialog from './RoleDialog'

type DialogState = { type: 'create' } | { type: 'edit' | 'delete'; role: Role } | null

const RolesView = () => {
  const can = usePermission()
  const queryClient = useQueryClient()
  const [dialog, setDialog] = useState<DialogState>(null)
  const { data: roles, error, refetch } = useQuery(rolesQuery())

  const closeDialog = () => setDialog(null)
  const finish = async () => {
    await queryClient.invalidateQueries({ queryKey: ['roles'] })
    void queryClient.invalidateQueries({ queryKey: ['users'] })
    closeDialog()
  }

  const save = useToastMutation({
    mutationFn: ({ id, input }: { id?: number; input: RoleInput }) =>
      id ? rolesApi.update(id, input) : rolesApi.create(input),
    onSuccess: finish,
    successMessage: 'Rol guardado',
    errorMessage: 'No se pudo guardar el rol'
  })
  const remove = useToastMutation({
    mutationFn: rolesApi.remove,
    onSuccess: finish,
    successMessage: 'Rol eliminado',
    errorMessage: 'No se pudo eliminar el rol'
  })

  // Los roles globales son compartidos: solo se modifican los propios.
  const getActions = (role: Role) =>
    role.userId
      ? [
          ...(can('edit-roles')
            ? [{ label: 'Editar', icon: 'tabler:pencil', onClick: () => setDialog({ type: 'edit', role }) }]
            : []),
          ...(can('delete-roles')
            ? [
                {
                  label: 'Eliminar',
                  icon: 'tabler:trash',
                  onClick: () => setDialog({ type: 'delete', role }),
                  danger: true
                }
              ]
            : [])
        ]
      : []

  if (error) return <QueryError error={error} onRetry={refetch} />

  return (
    <>
      <PageHeader
        title='Roles'
        subtitle='Los roles globales vienen con el sistema; los personalizados son tuyos.'
        actions={
          <Can permission='create-roles'>
            <Button
              variant='contained'
              startIcon={<Icon icon='tabler:plus' />}
              onClick={() => setDialog({ type: 'create' })}
            >
              Nuevo rol
            </Button>
          </Can>
        }
      />
      <DataTable
        label='Roles'
        rows={roles}
        emptyText='Todavía no hay roles'
        columns={[
          { header: 'Nombre', render: role => <RoleChip role={role} /> },
          { header: 'Identificador', render: ({ slug }) => <code>{slug}</code> },
          {
            header: 'Tipo',
            render: ({ userId }) => (
              <Chip
                size='small'
                variant='outlined'
                color={userId ? 'default' : 'primary'}
                label={userId ? 'Personalizado' : 'Global'}
              />
            )
          },
          {
            header: 'Acciones',
            align: 'right',
            render: role => <ActionsMenu label={`Acciones de ${role.name}`} actions={getActions(role)} />
          }
        ]}
      />

      {(dialog?.type === 'create' || dialog?.type === 'edit') && (
        <RoleDialog
          role={dialog.type === 'edit' ? dialog.role : undefined}
          loading={save.isPending}
          onSubmit={input => save.mutate({ id: dialog.type === 'edit' ? dialog.role.id : undefined, input })}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'delete' && (
        <ConfirmDialog
          title='¿Eliminar el rol?'
          description={`Quienes tengan el rol "${dialog.role.name}" van a perder sus permisos.`}
          loading={remove.isPending}
          onConfirm={() => remove.mutate(dialog.role.id)}
          onClose={closeDialog}
        />
      )}
    </>
  )
}

export default RolesView
