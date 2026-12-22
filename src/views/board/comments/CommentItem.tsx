import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import UserAvatar from 'src/components/UserAvatar'
import { useAuth } from 'src/context/AuthContext'
import { formatRelative } from 'src/lib/dates'
import { getFullName } from 'src/lib/people'
import type { TaskComment } from 'src/types'

type Props = { comment: TaskComment; onReply: () => void; onDelete: () => void }

const CommentItem = ({ comment, onReply, onDelete }: Props) => {
  const { user } = useAuth()
  const author = comment.author ?? { id: comment.createdBy, name: 'Usuario' }

  return (
    <Box sx={{ display: 'flex', gap: 3 }}>
      <UserAvatar user={author} />
      <Box sx={{ minWidth: 0 }}>
        <Typography variant='body2'>
          <strong>{getFullName(author)}</strong>
          {comment.createdAt && (
            <Box component='span' sx={{ ml: 2, color: 'text.secondary' }}>
              {formatRelative(comment.createdAt)}
            </Box>
          )}
        </Typography>
        <Typography
          sx={{
            mt: 0.5,
            whiteSpace: 'pre-wrap',
            overflowWrap: 'anywhere',
            ...(comment.isDeleted && { fontStyle: 'italic', color: 'text.disabled' })
          }}
        >
          {comment.content}
        </Typography>
        {!comment.isDeleted && (
          <Box sx={{ ml: -2.25 }}>
            <Button size='small' onClick={onReply}>
              Responder
            </Button>
            {comment.createdBy === user?.id && (
              <Button size='small' color='error' onClick={onDelete}>
                Eliminar
              </Button>
            )}
          </Box>
        )}
      </Box>
    </Box>
  )
}

export default CommentItem
