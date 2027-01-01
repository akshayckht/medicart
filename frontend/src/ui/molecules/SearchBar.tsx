import Box from '@mui/material/Box'
import InputAdornment from '@mui/material/InputAdornment'
import OutlinedInput from '@mui/material/OutlinedInput'
import SearchOutlined from '@mui/icons-material/SearchOutlined'
import type { SxProps, Theme } from '@mui/material/styles'

type SearchBarProps = {
  placeholder?: string
  sx?: SxProps<Theme>
}

export function SearchBar({ placeholder = 'Search medicines, devices…', sx }: SearchBarProps) {
  return (
    <Box component="form" role="search" onSubmit={(e) => e.preventDefault()} sx={sx}>
      <OutlinedInput
        fullWidth
        type="search"
        placeholder={placeholder}
        startAdornment={
          <InputAdornment position="start">
            <SearchOutlined sx={{ fontSize: 20, color: 'text.secondary' }} />
          </InputAdornment>
        }
        slotProps={{ input: { 'aria-label': 'Search products' } }}
        sx={(theme) => ({
          height: 40,
          pl: 2,
          bgcolor: 'background.default',
          fontSize: 14,
          '& .MuiOutlinedInput-notchedOutline': { borderColor: theme.palette.input.border },
          '& .MuiInputAdornment-root': { mr: 1.5 },
          '& input::placeholder': { color: theme.palette.input.placeholder, opacity: 1 },
        })}
      />
    </Box>
  )
}
