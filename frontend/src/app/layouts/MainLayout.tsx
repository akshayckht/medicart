import Box from '@mui/material/Box'
import { Outlet } from 'react-router'
import { Navbar } from '../../ui/organisms/Navbar'

export function MainLayout() {
  return (
    <>
      <Navbar />
      <Box component="main">
        <Outlet />
      </Box>
    </>
  )
}
