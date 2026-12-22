import type { AppPage } from 'src/types/page'
import DashboardView from 'src/views/dashboard/DashboardView'

const DashboardPage: AppPage = () => <DashboardView />

DashboardPage.permission = 'view-dashboard'
DashboardPage.title = 'Panel'

export default DashboardPage
