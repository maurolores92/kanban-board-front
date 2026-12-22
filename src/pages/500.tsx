import BlankLayout from 'src/@core/layouts/BlankLayout'
import type { AppPage } from 'src/types/page'
import ErrorPage from 'src/views/ErrorPage'

const Error500: AppPage = () => (
  <ErrorPage
    title='Algo salió mal'
    description='Tuvimos un problema al cargar la página. Probá de nuevo en unos minutos.'
  />
)

Error500.access = 'public'
Error500.title = 'Algo salió mal'
Error500.getLayout = page => <BlankLayout>{page}</BlankLayout>

export default Error500
