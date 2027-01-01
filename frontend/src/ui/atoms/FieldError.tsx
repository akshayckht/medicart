import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import ErrorOutlined from '@mui/icons-material/ErrorOutlined'

type FieldErrorProps = {
  id: string
  children: ReactNode
}

// An icon and a message, so the error is never shown by colour alone.
export function FieldError({ id, children }: FieldErrorProps) {
  return (
    <Box
      id={id}
      role="alert"
      sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.5, mt: 0.5, fontSize: 14, color: 'error.main' }}
    >
      <ErrorOutlined aria-hidden sx={{ fontSize: 16, mt: '3px' }} />
      <span>{children}</span>
    </Box>
  )
}
