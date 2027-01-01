import Box from '@mui/material/Box'
import { Link as RouterLink } from 'react-router'
import logoUrl from '../../assets/medicart-logo-full.svg'

export function Logo() {
  return (
    <Box
      component={RouterLink}
      to="/"
      aria-label="MediCart home"
      sx={(theme) => ({
        display: 'inline-flex',
        alignItems: 'center',
        borderRadius: 1,
        '&:focus-visible': {
          outline: `2px solid ${theme.palette.primary.main}`,
          outlineOffset: 2,
        },
      })}
    >
      <Box component="img" src={logoUrl} alt="" sx={{ display: 'block', height: { xs: 40, md: 44 }, width: 'auto' }} />
    </Box>
  )
}
