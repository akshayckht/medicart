import { createTheme } from '@mui/material/styles'

declare module '@mui/material/styles' {
  interface Palette {
    input: { border: string; placeholder: string }
  }
  interface PaletteOptions {
    input?: { border: string; placeholder: string }
  }
}

const RADIUS = 8

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#00796B', dark: '#004D40', contrastText: '#FFFFFF' },
    background: { default: '#F7F9FA', paper: '#FFFFFF' },
    text: { primary: '#1A2027', secondary: '#5A6672' },
    divider: '#E3E8EC',
    input: { border: '#CFD8DC', placeholder: '#9AA5B1' },
  },
  typography: {
    fontFamily: '"Inter Variable", "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: { borderRadius: RADIUS },
  components: {
    MuiButtonBase: {
      styleOverrides: {
        root: ({ theme }) => ({
          '&.Mui-focusVisible': {
            outline: `2px solid ${theme.palette.primary.main}`,
            outlineOffset: 2,
          },
        }),
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: RADIUS } },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: RADIUS,
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: theme.palette.primary.main,
          },
        }),
      },
    },
  },
})
