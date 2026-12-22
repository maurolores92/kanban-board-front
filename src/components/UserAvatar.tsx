import Avatar from '@mui/material/Avatar'
import Tooltip from '@mui/material/Tooltip'
import { getAvatarColor, getFullName, getInitials } from 'src/lib/people'

type Props = {
  user: { id: number; name: string; lastName?: string | null }
  size?: number
  tooltip?: boolean
}

const UserAvatar = ({ user, size = 28, tooltip = false }: Props) => {
  const avatar = (
    <Avatar
      aria-label={getFullName(user)}
      sx={{ width: size, height: size, fontSize: size * 0.4, bgcolor: getAvatarColor(user.id), color: '#fff' }}
    >
      {getInitials(user)}
    </Avatar>
  )

  return tooltip ? <Tooltip title={getFullName(user)}>{avatar}</Tooltip> : avatar
}

export default UserAvatar
