import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import { useState, type ComponentProps } from 'react'
import type { FieldValues } from 'react-hook-form'
import Icon from 'src/@core/components/icon'
import FormField from 'src/components/FormField'

const PasswordField = <T extends FieldValues>(props: ComponentProps<typeof FormField<T>>) => {
  const [visible, setVisible] = useState(false)

  return (
    <FormField
      {...props}
      type={visible ? 'text' : 'password'}
      slotProps={{
        input: {
          endAdornment: (
            <InputAdornment position='end'>
              <IconButton
                edge='end'
                aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                onClick={() => setVisible(current => !current)}
              >
                <Icon fontSize='1.25rem' icon={visible ? 'tabler:eye' : 'tabler:eye-off'} />
              </IconButton>
            </InputAdornment>
          )
        }
      }}
    />
  )
}

export default PasswordField
