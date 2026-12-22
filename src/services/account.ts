import type { AppNotification, AuthUser, NotificationStatus, Permission, Role, User } from 'src/types'
import { http } from './http'

export type RegisterInput = { name: string; lastName: string; email: string; phone: string; password: string }
export type UserInput = { name: string; lastName: string; email: string; password?: string; roleId: number | null }
export type RoleInput = { name: string; slug: string; color: string }

export const authApi = {
  login: (email: string, password: string) => http.post<{ accessToken: string }>('/auth/login', { email, password }),
  register: (input: RegisterInput) => http.post<{ accessToken: string }>('/auth/register', input),
  me: () => http.get<AuthUser>('/auth/me')
}

export const usersApi = {
  list: async () => (await http.get<User[]>('/users/all')) ?? [],
  create: (input: UserInput) => http.post<User>('/users', input),
  update: (id: number, { password: _password, ...input }: UserInput) => http.put<User>(`/users/${id}`, input),
  remove: (id: number) => http.remove(`/users/${id}`)
}

export const rolesApi = {
  global: () => http.get<Role[]>('/users/roles/available'),
  custom: () => http.get<Role[]>('/users/roles/my-roles'),
  /** Roles que puede tener un miembro del equipo. */
  forMembers: () => http.get<Role[]>('/role'),
  create: (input: RoleInput) => http.post<Role>('/users/roles/create', input),
  update: (id: number, input: RoleInput) => http.put<Role>(`/users/roles/${id}`, input),
  remove: (id: number) => http.remove(`/users/roles/${id}`)
}

export const permissionsApi = {
  list: () => http.get<Permission[]>('/permissions'),
  byRole: (roleId: number) => http.get<Permission[]>(`/permissions/role/${roleId}`),
  assign: (roleId: number, permissionIds: number[]) =>
    http.post<void>('/permissions/assign-to-role', { roleId, permissionIds })
}

export const notificationsApi = {
  list: async (status: NotificationStatus) =>
    (await http.get<AppNotification[]>('/notifications/me', { status })) ?? [],
  markAsRead: (id: number) => http.put<void>(`/notifications/${id}/read`, {}),
  markAllAsRead: () => http.put<void>('/notifications/me/read-all', {})
}
