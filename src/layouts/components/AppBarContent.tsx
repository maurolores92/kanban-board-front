import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Icon from 'src/@core/components/icon'
import type { Settings } from 'src/@core/context/settingsContext'
import ModeToggler from 'src/@core/layouts/components/shared-components/ModeToggler'
import UserDropdown from 'src/@core/layouts/components/shared-components/UserDropdown'
import { isDemoSession } from 'src/lib/session'
import NotificationsBell from 'src/views/notifications/NotificationsBell'

type Props = {
  hidden: boolean
  settings: Settings
  toggleNavVisibility: () => void
  saveSettings: (values: Settings) => void
}

const AppBarContent = ({ hidden, settings, saveSettings, toggleNavVisibility }: Props) => (
  <Box sx={{ width: '100%', display: 'flex', alignItems: 'center', gap: 1 }}>
    {hidden && (
      <IconButton color='inherit' aria-label='Abrir menú' onClick={toggleNavVisibility} sx={{ ml: -2 }}>
        <Icon fontSize='1.5rem' icon='tabler:menu-2' />
      </IconButton>
    )}
    {isDemoSession() && (
      <Tooltip title='Los datos son de ejemplo y se guardan solo en este navegador'>
        <Chip size='small' color='warning' variant='outlined' label='Modo demo' />
      </Tooltip>
    )}
    <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center' }}>
      <ModeToggler settings={settings} saveSettings={saveSettings} />
      <NotificationsBell />
      <UserDropdown />
    </Box>
  </Box>
)

export default AppBarContent
