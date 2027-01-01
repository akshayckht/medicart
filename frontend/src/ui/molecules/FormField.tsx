import { useId } from 'react'
import type { HTMLInputTypeAttribute, ReactNode } from 'react'
import { Controller } from 'react-hook-form'
import type { Control, FieldPath, FieldValues } from 'react-hook-form'
import FormControl from '@mui/material/FormControl'
import FormLabel from '@mui/material/FormLabel'
import OutlinedInput from '@mui/material/OutlinedInput'
import Typography from '@mui/material/Typography'
import { FieldError } from '../atoms/FieldError'

export type FormFieldProps<T extends FieldValues> = {
  control: Control<T>
  name: FieldPath<T>
  label: string
  autoComplete: string
  type?: HTMLInputTypeAttribute
  inputMode?: 'numeric'
  placeholder?: string
  hint?: string
  startAdornment?: ReactNode
  endAdornment?: ReactNode
  // Shown after the error message, for example a link that solves the problem.
  errorAction?: ReactNode
  // Cleans up what the user typed before it is saved in the form.
  format?: (value: string) => string
  // Another field to check again when this one changes.
  alsoCheck?: FieldPath<T>
}

// A label above, the input, then the error and the hint below.
export function FormField<T extends FieldValues>({
  control,
  name,
  label,
  autoComplete,
  type = 'text',
  inputMode,
  placeholder,
  hint,
  startAdornment,
  endAdornment,
  errorAction,
  format,
  alsoCheck,
}: FormFieldProps<T>) {
  const id = useId()
  const errorId = `${id}-error`
  const hintId = `${id}-hint`

  return (
    <Controller
      control={control}
      name={name}
      rules={{ deps: alsoCheck }}
      render={({ field, fieldState: { error } }) => (
        <FormControl fullWidth error={Boolean(error)}>
          <FormLabel
            htmlFor={id}
            sx={{
              mb: 0.5,
              fontSize: 14,
              fontWeight: 600,
              '&, &.Mui-focused, &.Mui-error': { color: 'text.primary' },
            }}
          >
            {label}
          </FormLabel>
          <OutlinedInput
            id={id}
            type={type}
            name={field.name}
            value={field.value}
            onChange={(event) =>
              field.onChange(format ? format(event.target.value) : event.target.value)
            }
            onBlur={field.onBlur}
            inputRef={field.ref}
            autoComplete={autoComplete}
            placeholder={placeholder}
            startAdornment={startAdornment}
            endAdornment={endAdornment}
            slotProps={{
              input: {
                inputMode,
                'aria-describedby':
                  [error && errorId, hint && hintId].filter(Boolean).join(' ') || undefined,
              },
            }}
            sx={(theme) => ({
              height: 48,
              bgcolor: 'background.paper',
              '&:not(.Mui-error):not(.Mui-focused):not(:hover) .MuiOutlinedInput-notchedOutline': {
                borderColor: theme.palette.input.border,
              },
              '& input::placeholder': { color: theme.palette.input.placeholder, opacity: 1 },
            })}
          />
          {error && (
            <FieldError id={errorId}>
              {error.message} {errorAction}
            </FieldError>
          )}
          {hint && (
            <Typography id={hintId} sx={{ mt: 0.5, fontSize: 14, color: 'text.secondary' }}>
              {hint}
            </Typography>
          )}
        </FormControl>
      )}
    />
  )
}
