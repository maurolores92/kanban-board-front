import type { Theme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useMemo, type ReactNode } from 'react'
import { useSettings } from 'src/@core/hooks/useSettings'
import Layout from 'src/@core/layouts/Layout'
import { usePermission } from 'src/hooks/usePermission'
import { getNavItems } from 'src/navigation/vertical'
import AppBarContent from './components/AppBarContent'

const UserLayout = ({ children }: { children: ReactNode }) => {
  const { settings, saveSettings } = useSettings()
  const can = usePermission()
  const navItems = useMemo(() => getNavItems(can), [can])
  const hidden = useMediaQuery((theme: Theme) => theme.breakpoints.down('lg'))

  return (
    <Layout
      hidden={hidden}
      settings={settings}
      saveSettings={saveSettings}
      verticalLayoutProps={{
        navMenu: { navItems },
        appBar: {
          content: ({ toggleNavVisibility }) => (
            <AppBarContent
              hidden={hidden}
              settings={settings}
              saveSettings={saveSettings}
              toggleNavVisibility={toggleNavVisibility}
            />
          )
        }
      }}
    >
      {children}
    </Layout>
  )
}

export default UserLayout
