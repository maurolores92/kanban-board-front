import Box from '@mui/material/Box'
import { useTheme } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'
import BrandLogo from 'src/components/BrandLogo'
import themeConfig from 'src/configs/themeConfig'

type Props = { illustration: 'login' | 'register'; title: string; subtitle: string; children: ReactNode }

const AuthLayout = ({ illustration, title, subtitle, children }: Props) => {
  const { mode } = useTheme().palette

  return (
    <Box component='main' className='content-right' sx={{ backgroundColor: 'background.paper' }}>
      <Box
        sx={{
          flex: 1,
          m: 8,
          mr: 0,
          borderRadius: '20px',
          position: 'relative',
          overflow: 'hidden',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'customColors.bodyBg',
          display: { xs: 'none', md: 'flex' }
        }}
      >
        <Box
          component='img'
          alt=''
          src={`/images/pages/auth-v2-${illustration}-illustration-${mode}.png`}
          sx={{ zIndex: 1, maxWidth: '80%', maxHeight: '70%', objectFit: 'contain' }}
        />
        <Box
          component='img'
          alt=''
          src={`/images/pages/auth-v2-mask-${mode}.png`}
          sx={{ position: 'absolute', bottom: 0, width: '100%', height: 260 }}
        />
      </Box>

      <Box
        sx={{
          width: '100%',
          maxWidth: { md: 450, lg: 560 },
          p: { xs: 6, sm: 12 },
          display: 'flex',
          alignItems: 'center'
        }}
      >
        <Box sx={{ width: '100%', maxWidth: 400, mx: 'auto' }}>
          <Box sx={{ mb: 8, display: 'flex', alignItems: 'center', gap: 2.5 }}>
            <BrandLogo size={36} />
            <Typography variant='h5' component='span' sx={{ fontWeight: 700 }}>
              {themeConfig.templateName}
            </Typography>
          </Box>
          <Typography variant='h3' component='h1' sx={{ mb: 1.5, fontWeight: 600 }}>
            {title}
          </Typography>
          <Typography sx={{ mb: 6, color: 'text.secondary' }}>{subtitle}</Typography>
          {children}
        </Box>
      </Box>
    </Box>
  )
}

export default AuthLayout
