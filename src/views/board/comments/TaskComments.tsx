import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useToastMutation } from 'src/hooks/useToastMutation'
import { commentsQuery } from 'src/queries/kanban'
import { commentsApi, type CommentInput } from 'src/services/kanban'
import type { TaskComment, User } from 'src/types'
import CommentForm from './CommentForm'
import CommentItem from './CommentItem'

const TaskComments = ({ taskId, users }: { taskId: number; users: User[] }) => {
  const queryClient = useQueryClient()
  const { data: comments = [], isPending, isError } = useQuery(commentsQuery(taskId))
  const [replyTo, setReplyTo] = useState<number | null>(null)
  const refresh = () => queryClient.invalidateQueries({ queryKey: commentsQuery(taskId).queryKey })

  const create = useToastMutation({
    mutationFn: (input: CommentInput) => commentsApi.create(taskId, input),
    onSuccess: async () => {
      await refresh()
      setReplyTo(null)
    },
    errorMessage: 'No se pudo publicar el comentario'
  })
  const remove = useToastMutation({
    mutationFn: commentsApi.remove,
    onSuccess: refresh,
    errorMessage: 'No se pudo eliminar el comentario'
  })

  const renderThread = (comment: TaskComment) => (
    <Box component='li' key={comment.id}>
      <CommentItem
        comment={comment}
        onReply={() => setReplyTo(comment.id)}
        onDelete={() => remove.mutate(comment.id)}
      />
      {replyTo === comment.id && (
        <Box sx={{ mt: 3, ml: 9 }}>
          <CommentForm
            autoFocus
            users={users}
            label='Tu respuesta'
            onSubmit={input => create.mutateAsync({ ...input, parentCommentId: comment.id })}
            onCancel={() => setReplyTo(null)}
          />
        </Box>
      )}
      {comment.replies.length > 0 && (
        <Stack
          component='ul'
          spacing={4}
          sx={{ mt: 4, ml: 4, pl: 4, listStyle: 'none', borderLeft: 1, borderColor: 'divider' }}
        >
          {comment.replies.map(renderThread)}
        </Stack>
      )}
    </Box>
  )

  return (
    <section aria-label='Comentarios'>
      <Typography variant='h6' component='h3' sx={{ mb: 3, fontWeight: 600 }}>
        Comentarios
      </Typography>
      <CommentForm users={users} label='Nuevo comentario' onSubmit={create.mutateAsync} />
      {isPending && <CircularProgress size={24} sx={{ mt: 5 }} />}
      {isError && (
        <Typography variant='body2' sx={{ mt: 5, color: 'error.main' }}>
          No pudimos cargar los comentarios.
        </Typography>
      )}
      <Stack component='ul' spacing={5} sx={{ mt: 5, mb: 0, p: 0, listStyle: 'none' }}>
        {comments.map(renderThread)}
      </Stack>
    </section>
  )
}

export default TaskComments
