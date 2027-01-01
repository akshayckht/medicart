import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import FavoriteBorderOutlined from '@mui/icons-material/FavoriteBorderOutlined'
import ShoppingCartOutlined from '@mui/icons-material/ShoppingCartOutlined'
import { Link as RouterLink } from 'react-router'
import { Logo } from '../atoms/Logo'
import { SearchBar } from '../molecules/SearchBar'

const iconSx = { fontSize: 22 }

export function Navbar() {
  return (
    <AppBar
      position="sticky"
      color="inherit"
      elevation={0}
      sx={{ bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider' }}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: 1280,
          mx: 'auto',
          px: { xs: 2, md: 3 },
          pb: { xs: 1.5, md: 0 },
          display: 'grid',
          alignItems: 'center',
          columnGap: 4,
          gridTemplateColumns: { xs: 'auto auto', md: 'auto minmax(0, 480px) auto' },
          gridTemplateRows: { xs: '64px auto', md: '64px' },
          gridTemplateAreas: {
            xs: '"logo actions" "search search"',
            md: '"logo search actions"',
          },
          justifyContent: 'space-between',
        }}
      >
        <Box sx={{ gridArea: 'logo', display: 'flex' }}>
          <Logo />
        </Box>

        <SearchBar sx={{ gridArea: 'search', minWidth: 0 }} />

        <Box sx={{ gridArea: 'actions', display: 'flex', alignItems: 'center', gap: { xs: 1, md: 2 } }}>
          <IconButton
            aria-label="Wishlist"
            sx={{ display: { xs: 'none', md: 'inline-flex' }, color: 'text.secondary' }}
          >
            <FavoriteBorderOutlined sx={iconSx} />
          </IconButton>
          <IconButton aria-label="Cart" sx={{ color: 'text.secondary' }}>
            <ShoppingCartOutlined sx={iconSx} />
          </IconButton>
          <Button
            component={RouterLink}
            to="/login"
            variant="contained"
            sx={{ height: { xs: 36, md: 40 }, px: { xs: 2, md: 2.5 } }}
          >
            Login
          </Button>
        </Box>
      </Box>
    </AppBar>
  )
}
