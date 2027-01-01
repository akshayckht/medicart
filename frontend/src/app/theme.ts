import { createTheme } from '@mui/material/styles'

declare module '@mui/material/styles' {
  interface Palette {
    input: { border: string; placeholder: string }
    tint: { primary: string }
  }
  interface PaletteOptions {
    input?: { border: string; placeholder: string }
    tint?: { primary: string }
  }
}

const RADIUS = 8
const CARD_RADIUS = 12

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#00796B', dark: '#004D40', contrastText: '#FFFFFF' },
    error: { main: '#C62828' },
    background: { default: '#F7F9FA', paper: '#FFFFFF' },
    text: { primary: '#1A2027', secondary: '#5A6672' },
    divider: '#E3E8EC',
    input: { border: '#CFD8DC', placeholder: '#9AA5B1' },
    tint: { primary: '#E0F2F1' },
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
      styleOverrides: {
        root: { borderRadius: RADIUS },
        // size="large" is the main button of a form.
        sizeLarge: { height: 48, fontSize: 16 },
      },
    },
    MuiCard: {
      styleOverrides: { root: { borderRadius: CARD_RADIUS } },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: RADIUS,
          '&.Mui-focused:not(.Mui-error) .MuiOutlinedInput-notchedOutline': {
            borderColor: theme.palette.primary.main,
          },
        }),
      },
    },
  },
})
