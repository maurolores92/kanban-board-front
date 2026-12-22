import type { AppPage } from 'src/types/page'
import PermissionsView from 'src/views/settings/PermissionsView'

const PermissionsPage: AppPage = () => <PermissionsView />

PermissionsPage.permission = 'view-permissions'
PermissionsPage.title = 'Permisos'

export default PermissionsPage
