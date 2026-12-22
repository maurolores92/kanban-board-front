import type { AppPage } from 'src/types/page'
import RolesView from 'src/views/settings/RolesView'

const RolesPage: AppPage = () => <RolesView />

RolesPage.permission = 'view-roles'
RolesPage.title = 'Roles'

export default RolesPage
