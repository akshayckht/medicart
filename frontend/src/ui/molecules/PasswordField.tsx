import { useState } from 'react'
import type { FieldValues } from 'react-hook-form'
import IconButton from '@mui/material/IconButton'
import VisibilityOffOutlined from '@mui/icons-material/VisibilityOffOutlined'
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined'
import { FormField } from './FormField'
import type { FormFieldProps } from './FormField'

type PasswordFieldProps<T extends FieldValues> = Omit<FormFieldProps<T>, 'type' | 'endAdornment'>

// A FormField with a button that shows or hides the password.
export function PasswordField<T extends FieldValues>(props: PasswordFieldProps<T>) {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <FormField
      {...props}
      type={isVisible ? 'text' : 'password'}
      endAdornment={
        <IconButton
          edge="end"
          aria-label={isVisible ? 'Hide password' : 'Show password'}
          onClick={() => setIsVisible(!isVisible)}
          sx={{ color: 'text.secondary' }}
        >
          {isVisible ? (
            <VisibilityOffOutlined sx={{ fontSize: 20 }} />
          ) : (
            <VisibilityOutlined sx={{ fontSize: 20 }} />
          )}
        </IconButton>
      }
    />
  )
}
