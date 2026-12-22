import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import { useState } from 'react'
import Icon from 'src/@core/components/icon'

export type MenuAction = { label: string; icon: string; onClick: () => void; danger?: boolean }

const ActionsMenu = ({ label, actions }: { label: string; actions: MenuAction[] }) => {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  if (!actions.length) return null

  return (
    <>
      <IconButton
        size='small'
        aria-label={label}
        aria-haspopup='true'
        aria-expanded={Boolean(anchorEl)}
        onClick={event => setAnchorEl(event.currentTarget)}
      >
        <Icon icon='tabler:dots-vertical' fontSize='1.125rem' />
      </IconButton>
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
        {actions.map(({ label: text, icon, onClick, danger }) => (
          <MenuItem
            key={text}
            sx={danger ? { color: 'error.main' } : undefined}
            onClick={() => {
              setAnchorEl(null)
              onClick()
            }}
          >
            <ListItemIcon sx={{ color: 'inherit' }}>
              <Icon icon={icon} fontSize='1.125rem' />
            </ListItemIcon>
            {text}
          </MenuItem>
        ))}
      </Menu>
    </>
  )
}

export default ActionsMenu
