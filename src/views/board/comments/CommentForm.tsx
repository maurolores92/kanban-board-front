import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import MenuList from '@mui/material/MenuList'
import Paper from '@mui/material/Paper'
import Popper from '@mui/material/Popper'
import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import CustomTextField from 'src/@core/components/mui/text-field'
import UserAvatar from 'src/components/UserAvatar'
import {
  filterMentionCandidates,
  getMentionedUserIds,
  getMentionQuery,
  insertMention,
  type MentionQuery
} from 'src/lib/mentions'
import { getFullName } from 'src/lib/people'
import type { User } from 'src/types'

const MAX_CANDIDATES = 5

type Props = {
  users: User[]
  label: string
  autoFocus?: boolean
  onSubmit: (input: { content: string; mentionedUserIds: number[] }) => Promise<unknown>
  onCancel?: () => void
}

/** Comentario con menciones: al escribir @ aparece la lista de personas. */
const CommentForm = ({ users, label, autoFocus, onSubmit, onCancel }: Props) => {
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  const [content, setContent] = useState('')
  const [mention, setMention] = useState<MentionQuery | null>(null)
  const [highlighted, setHighlighted] = useState(0)
  const [sending, setSending] = useState(false)

  const candidates = mention ? filterMentionCandidates(users, mention.query).slice(0, MAX_CANDIDATES) : []

  const selectCandidate = (user: User) => {
    const input = inputRef.current
    if (!input || !mention) return
    const result = insertMention(content, input.selectionStart, mention, user)
    setContent(result.text)
    setMention(null)
    requestAnimationFrame(() => {
      input.focus()
      input.setSelectionRange(result.cursor, result.cursor)
    })
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    if (!candidates.length) return
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]

    if (step) {
      event.preventDefault()
      setHighlighted(current => (current + step + candidates.length) % candidates.length)
    } else if (event.key === 'Enter' || event.key === 'Tab') {
      event.preventDefault()
      selectCandidate(candidates[highlighted])
    } else if (event.key === 'Escape') {
      event.stopPropagation()
      setMention(null)
    }
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const text = content.trim()
    if (!text) return

    setSending(true)
    try {
      await onSubmit({ content: text, mentionedUserIds: getMentionedUserIds(text, users) })
      setContent('')
    } catch {
      // El error ya se avisó; se conserva el texto para reintentar.
    } finally {
      setSending(false)
    }
  }

  return (
    <Box component='form' onSubmit={handleSubmit}>
      <CustomTextField
        ref={inputRef}
        fullWidth
        multiline
        minRows={2}
        autoFocus={autoFocus}
        value={content}
        placeholder='Escribí un comentario. Usá @ para mencionar.'
        onKeyDown={handleKeyDown}
        onBlur={() => setMention(null)}
        onChange={event => {
          setContent(event.target.value)
          setMention(getMentionQuery(event.target.value, event.target.selectionStart ?? event.target.value.length))
          setHighlighted(0)
          setAnchorEl(event.target)
        }}
        slotProps={{ htmlInput: { 'aria-label': label, maxLength: 2000 } }}
      />
      <Popper
        open={candidates.length > 0}
        anchorEl={anchorEl}
        placement='bottom-start'
        sx={{ zIndex: theme => theme.zIndex.modal + 1 }}
      >
        <Paper elevation={8} sx={{ mt: 1, minWidth: 240 }}>
          <MenuList dense aria-label='Personas para mencionar'>
            {candidates.map((user, index) => (
              <MenuItem
                key={user.id}
                selected={index === highlighted}
                // Evita que el campo pierda el foco antes de insertar la mención.
                onMouseDown={event => event.preventDefault()}
                onClick={() => selectCandidate(user)}
                sx={{ gap: 2 }}
              >
                <UserAvatar user={user} size={24} />
                {getFullName(user)}
              </MenuItem>
            ))}
          </MenuList>
        </Paper>
      </Popper>
      <Box sx={{ mt: 2, display: 'flex', gap: 2 }}>
        <Button size='small' type='submit' variant='contained' loading={sending} disabled={!content.trim()}>
          Comentar
        </Button>
        {onCancel && (
          <Button size='small' color='secondary' onClick={onCancel}>
            Cancelar
          </Button>
        )}
      </Box>
    </Box>
  )
}

export default CommentForm
