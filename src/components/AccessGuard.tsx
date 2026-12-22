import { useRouter } from 'next/router'
import { useEffect, type ReactNode } from 'react'
import Spinner from 'src/@core/components/spinner'
import { useAuth } from 'src/context/AuthContext'
import { getHomeRoute, getSafeReturnUrl } from 'src/lib/navigation'
import type { PageAccess } from 'src/types/page'

/** Decide quién puede ver cada página según si hay sesión iniciada. */
const AccessGuard = ({ access, children }: { access: PageAccess; children: ReactNode }) => {
  const { user, loading } = useAuth()
  const router = useRouter()

  const mustLogin = access === 'private' && !user
  const mustLeave = access === 'guest' && Boolean(user)

  useEffect(() => {
    if (!router.isReady || loading) return

    if (mustLogin) {
      void router.replace({ pathname: '/login', query: router.asPath === '/' ? {} : { returnUrl: router.asPath } })
    } else if (mustLeave) {
      void router.replace(getSafeReturnUrl(router.query.returnUrl) ?? getHomeRoute(user?.permissions))
    }
    // `router` cambia en cada navegación; alcanza con reaccionar a la sesión y a la página.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.isReady, loading, mustLogin, mustLeave])

  if (access !== 'public' && (loading || mustLogin || mustLeave)) return <Spinner />

  return children
}

export default AccessGuard
