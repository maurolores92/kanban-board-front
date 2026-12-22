import '@fontsource-variable/public-sans'
import { AppCacheProvider, type EmotionCacheProviderProps } from '@mui/material-nextjs/v16-pagesRouter'
import { QueryClientProvider } from '@tanstack/react-query'
import type { AppProps } from 'next/app'
import Head from 'next/head'
import { Router } from 'next/router'
import NProgress from 'nprogress'
import { useState } from 'react'
import { Toaster } from 'react-hot-toast'
import { SettingsConsumer, SettingsProvider } from 'src/@core/context/settingsContext'
import ThemeComponent from 'src/@core/theme/ThemeComponent'
import AccessGuard from 'src/components/AccessGuard'
import PermissionGuard from 'src/components/PermissionGuard'
import Realtime from 'src/components/Realtime'
import themeConfig from 'src/configs/themeConfig'
import { AuthProvider } from 'src/context/AuthContext'
import UserLayout from 'src/layouts/UserLayout'
import { createQueryClient } from 'src/queries/client'
import type { AppPage } from 'src/types/page'
import '../../styles/globals.css'

const DESCRIPTION = 'Tableros Kanban con drag & drop, permisos por rol, menciones y generación asistida por IA.'

Router.events.on('routeChangeStart', () => NProgress.start())
Router.events.on('routeChangeError', () => NProgress.done())
Router.events.on('routeChangeComplete', () => NProgress.done())

type Props = AppProps & EmotionCacheProviderProps & { Component: AppPage }

const App = ({ Component, pageProps, ...props }: Props) => {
  const [queryClient] = useState(createQueryClient)
  const { access = 'private', permission, title } = Component
  const getLayout = Component.getLayout ?? (page => <UserLayout>{page}</UserLayout>)
  const pageTitle = title ? `${title} · ${themeConfig.templateName}` : themeConfig.templateName

  return (
    <AppCacheProvider {...props}>
      <Head>
        <title>{pageTitle}</title>
        <meta name='description' content={DESCRIPTION} />
        <meta name='viewport' content='initial-scale=1, width=device-width' />
        <meta property='og:type' content='website' />
        <meta property='og:title' content={pageTitle} />
        <meta property='og:description' content={DESCRIPTION} />
      </Head>

      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <SettingsProvider>
            <SettingsConsumer>
              {({ settings }) => (
                <ThemeComponent settings={settings}>
                  <Realtime />
                  <AccessGuard access={access}>
                    {getLayout(
                      <PermissionGuard permission={permission}>
                        <Component {...pageProps} />
                      </PermissionGuard>
                    )}
                  </AccessGuard>
                  <Toaster position={settings.toastPosition} toastOptions={{ className: 'app-toast' }} />
                </ThemeComponent>
              )}
            </SettingsConsumer>
          </SettingsProvider>
        </AuthProvider>
      </QueryClientProvider>
    </AppCacheProvider>
  )
}

export default App
