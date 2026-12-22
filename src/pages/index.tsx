import { useRouter } from 'next/router'
import { useEffect } from 'react'
import Spinner from 'src/@core/components/spinner'
import { useAuth } from 'src/context/AuthContext'
import { getHomeRoute } from 'src/lib/navigation'
import type { AppPage } from 'src/types/page'

const HomePage: AppPage = () => {
  const { user } = useAuth()
  const router = useRouter()

  useEffect(() => {
    void router.replace(getHomeRoute(user?.permissions))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <Spinner />
}

HomePage.getLayout = page => page

export default HomePage
