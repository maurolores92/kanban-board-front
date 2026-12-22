import BlankLayout from 'src/@core/layouts/BlankLayout'
import type { AppPage } from 'src/types/page'
import ErrorPage from 'src/views/ErrorPage'

const Error404: AppPage = () => (
  <ErrorPage
    title='No encontramos esta página'
    description='Puede que el enlace esté mal escrito o que ya no exista.'
  />
)

Error404.access = 'public'
Error404.title = 'No encontramos esta página'
Error404.getLayout = page => <BlankLayout>{page}</BlankLayout>

export default Error404
