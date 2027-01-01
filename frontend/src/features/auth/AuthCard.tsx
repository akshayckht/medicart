import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'

type AuthCardProps = {
  // Shown above the title.
  header?: ReactNode
  title: string
  subtitle: ReactNode
  maxWidth: number
  children: ReactNode
  footer?: ReactNode
}

// A white card on wide screens. On phones the content sits directly on the page.
export function AuthCard({ header, title, subtitle, maxWidth, children, footer }: AuthCardProps) {
  return (
    <Card
      elevation={0}
      sx={{
        width: '100%',
        maxWidth,
        overflow: 'visible',
        display: 'flex',
        flexDirection: 'column',
        flexGrow: { xs: 1, sm: 0 },
        p: { xs: 0, sm: 4 },
        border: { xs: 0, sm: 1 },
        borderColor: { sm: 'divider' },
        boxShadow: { sm: '0 1px 3px rgba(26, 32, 39, 0.08)' },
      }}
    >
      {header}
      <Typography component="h1" sx={{ fontSize: 24, fontWeight: 600, lineHeight: 1.3 }}>
        {title}
      </Typography>
      <Typography sx={{ mt: 0.5, mb: 3, fontSize: { xs: 16, sm: 14 }, color: 'text.secondary' }}>
        {subtitle}
      </Typography>

      {children}

      {footer && (
        <Box
          sx={{
            mt: { xs: 'auto', sm: 3 },
            pt: { xs: 4, sm: 2 },
            borderTop: { xs: 0, sm: 1 },
            borderColor: { sm: 'divider' },
            fontSize: 14,
            color: 'text.secondary',
            textAlign: 'center',
          }}
        >
          {footer}
        </Box>
      )}
    </Card>
  )
}
