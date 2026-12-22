import type { TextFieldProps } from '@mui/material/TextField'
import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form'
import CustomTextField from 'src/@core/components/mui/text-field'

type Props<T extends FieldValues> = Omit<TextFieldProps, 'name' | 'variant'> & {
  name: FieldPath<T>
  control: Control<T>
}

/** Campo de texto conectado a react-hook-form, con su mensaje de error. */
const FormField = <T extends FieldValues>({ name, control, helperText, ...props }: Props<T>) => (
  <Controller
    name={name}
    control={control}
    render={({ field: { ref, ...field }, fieldState: { error } }) => (
      <CustomTextField
        fullWidth
        id={`field-${name}`}
        {...props}
        {...field}
        ref={ref}
        error={Boolean(error)}
        helperText={error?.message ?? helperText}
      />
    )}
  />
)

export default FormField
