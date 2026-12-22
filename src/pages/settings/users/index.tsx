import type { AppPage } from 'src/types/page'
import UsersView from 'src/views/settings/UsersView'

const UsersPage: AppPage = () => <UsersView />

UsersPage.permission = 'view-users'
UsersPage.title = 'Usuarios'

export default UsersPage
