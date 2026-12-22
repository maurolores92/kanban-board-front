import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import Icon from 'src/@core/components/icon'
import ActionsMenu from 'src/components/ActionsMenu'
import Can from 'src/components/Can'
import ConfirmDialog from 'src/components/ConfirmDialog'
import DataTable from 'src/components/DataTable'
import PageHeader from 'src/components/PageHeader'
import QueryError from 'src/components/QueryError'
import UserAvatar from 'src/components/UserAvatar'
import { useAuth } from 'src/context/AuthContext'
import { usePermission } from 'src/hooks/usePermission'
import { useToastMutation } from 'src/hooks/useToastMutation'
import { getFullName } from 'src/lib/people'
import { memberRolesQuery } from 'src/queries/access'
import { usersQuery } from 'src/queries/kanban'
import { usersApi, type UserInput } from 'src/services/account'
import type { User } from 'src/types'
import RoleChip from './RoleChip'
import UserDialog from './UserDialog'

type DialogState = { type: 'create' } | { type: 'edit' | 'delete'; user: User } | null

const UsersView = () => {
  const { user: currentUser } = useAuth()
  const can = usePermission()
  const queryClient = useQueryClient()
  const [dialog, setDialog] = useState<DialogState>(null)
  const { data: users, error, refetch } = useQuery(usersQuery())
  const { data: roles = [] } = useQuery(memberRolesQuery())

  const closeDialog = () => setDialog(null)
  const finish = async () => {
    await queryClient.invalidateQueries({ queryKey: usersQuery().queryKey })
    // Las tareas muestran el nombre de la persona asignada.
    void queryClient.invalidateQueries({ queryKey: ['boards'] })
    closeDialog()
  }

  const save = useToastMutation({
    mutationFn: ({ id, input }: { id?: number; input: UserInput }) =>
      id ? usersApi.update(id, input) : usersApi.create(input),
    onSuccess: finish,
    successMessage: 'Usuario guardado',
    errorMessage: 'No se pudo guardar el usuario'
  })
  const remove = useToastMutation({
    mutationFn: usersApi.remove,
    onSuccess: finish,
    successMessage: 'Usuario eliminado',
    errorMessage: 'No se pudo eliminar el usuario'
  })

  const getActions = (user: User) => [
    ...(can('edit-users')
      ? [{ label: 'Editar', icon: 'tabler:pencil', onClick: () => setDialog({ type: 'edit', user }) }]
      : []),
    ...(can('delete-users') && user.id !== currentUser?.id
      ? [{ label: 'Eliminar', icon: 'tabler:trash', onClick: () => setDialog({ type: 'delete', user }), danger: true }]
      : [])
  ]

  if (error) return <QueryError error={error} onRetry={refetch} />

  return (
    <>
      <PageHeader
        title='Usuarios'
        subtitle='Las personas que trabajan en tus tableros.'
        actions={
          <Can permission='create-users'>
            <Button
              variant='contained'
              startIcon={<Icon icon='tabler:plus' />}
              onClick={() => setDialog({ type: 'create' })}
            >
              Nuevo usuario
            </Button>
          </Can>
        }
      />
      <DataTable
        label='Usuarios'
        rows={users}
        emptyText='Todavía no hay usuarios'
        columns={[
          {
            header: 'Nombre',
            render: user => (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                <UserAvatar user={user} size={34} />
                <div>
                  <Typography sx={{ fontWeight: 500 }}>{getFullName(user)}</Typography>
                  <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                    {user.email}
                  </Typography>
                </div>
              </Box>
            )
          },
          { header: 'Rol', render: ({ role }) => (role ? <RoleChip role={role} /> : 'Sin rol') },
          {
            header: 'Tipo',
            render: ({ isAdmin }) => (
              <Chip
                size='small'
                variant='outlined'
                color={isAdmin ? 'primary' : 'default'}
                label={isAdmin ? 'Administrador' : 'Usuario'}
              />
            )
          },
          {
            header: 'Acciones',
            align: 'right',
            render: user => <ActionsMenu label={`Acciones de ${getFullName(user)}`} actions={getActions(user)} />
          }
        ]}
      />

      {(dialog?.type === 'create' || dialog?.type === 'edit') && (
        <UserDialog
          user={dialog.type === 'edit' ? dialog.user : undefined}
          roles={roles}
          loading={save.isPending}
          onSubmit={input => save.mutate({ id: dialog.type === 'edit' ? dialog.user.id : undefined, input })}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'delete' && (
        <ConfirmDialog
          title='¿Eliminar el usuario?'
          description={`${getFullName(dialog.user)} va a perder el acceso. No se puede deshacer.`}
          loading={remove.isPending}
          onConfirm={() => remove.mutate(dialog.user.id)}
          onClose={closeDialog}
        />
      )}
    </>
  )
}

export default UsersView
