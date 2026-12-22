import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import { useState, type FormEvent } from 'react'
import Icon from 'src/@core/components/icon'
import CustomTextField from 'src/@core/components/mui/text-field'
import { useToastMutation } from 'src/hooks/useToastMutation'
import { isDemoSession } from 'src/lib/session'
import type { TaskSuggestion } from 'src/types'

type Props = {
  title: string
  placeholder: string
  loading: boolean
  suggest: (prompt: string) => Promise<TaskSuggestion[]>
  onCreate: (selected: TaskSuggestion[]) => void
  onClose: () => void
}

/** Pide sugerencias a la IA y deja elegir cuáles crear. */
const SuggestDialog = ({ title, placeholder, loading, suggest, onCreate, onClose }: Props) => {
  const [prompt, setPrompt] = useState('')
  const [suggestions, setSuggestions] = useState<TaskSuggestion[]>([])
  const [selected, setSelected] = useState<Set<number>>(new Set())

  const generate = useToastMutation({
    mutationFn: suggest,
    onSuccess: items => {
      setSuggestions(items)
      setSelected(new Set(items.keys()))
    },
    errorMessage: 'No se pudieron generar sugerencias'
  })

  const handleGenerate = (event: FormEvent) => {
    event.preventDefault()
    if (prompt.trim()) generate.mutate(prompt.trim())
  }

  const toggle = (index: number) =>
    setSelected(current => {
      const next = new Set(current)
      if (!next.delete(index)) next.add(index)

      return next
    })

  return (
    <Dialog open fullWidth maxWidth='sm' onClose={onClose} aria-labelledby='suggest-dialog-title'>
      <DialogTitle id='suggest-dialog-title'>{title}</DialogTitle>
      <DialogContent>
        {isDemoSession() && (
          <Alert severity='info' sx={{ mb: 4 }}>
            En la demo las sugerencias son de ejemplo: no se consulta a ningún modelo.
          </Alert>
        )}
        <Box component='form' onSubmit={handleGenerate}>
          <CustomTextField
            id='suggest-prompt'
            fullWidth
            multiline
            autoFocus
            minRows={2}
            label='¿Qué necesitás organizar?'
            placeholder={placeholder}
            value={prompt}
            onChange={event => setPrompt(event.target.value)}
          />
          <Button
            type='submit'
            variant='tonal'
            loading={generate.isPending}
            disabled={!prompt.trim()}
            startIcon={<Icon icon='tabler:sparkles' />}
            sx={{ mt: 3 }}
          >
            {suggestions.length ? 'Generar de nuevo' : 'Generar'}
          </Button>
        </Box>

        {suggestions.length > 0 && (
          <List aria-label='Sugerencias' sx={{ mt: 3, pb: 0 }}>
            {suggestions.map(({ name, description }, index) => (
              <ListItem key={`${index}-${name}`} disablePadding>
                <ListItemButton dense onClick={() => toggle(index)} sx={{ borderRadius: 1 }}>
                  <ListItemIcon>
                    <Checkbox
                      edge='start'
                      checked={selected.has(index)}
                      tabIndex={-1}
                      slotProps={{ input: { 'aria-label': name } }}
                    />
                  </ListItemIcon>
                  <ListItemText primary={name} secondary={description} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        )}
      </DialogContent>
      <DialogActions>
        <Button color='secondary' onClick={onClose}>
          Cancelar
        </Button>
        <Button
          variant='contained'
          loading={loading}
          disabled={!selected.size}
          onClick={() => onCreate(suggestions.filter((_, index) => selected.has(index)))}
        >
          {selected.size ? `Crear ${selected.size}` : 'Crear'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default SuggestDialog
