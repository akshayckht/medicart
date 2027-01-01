import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined'
import MedicalServicesOutlined from '@mui/icons-material/MedicalServicesOutlined'
import VerifiedUserOutlined from '@mui/icons-material/VerifiedUserOutlined'
import { Outlet } from 'react-router'
import illustrationUrl from '../../assets/pharmacy-illustration.jpg'
import { Logo } from '../../ui/atoms/Logo'

const trustPoints = [
  { label: 'Genuine medicines', Icon: VerifiedUserOutlined },
  { label: 'Licensed pharmacists', Icon: MedicalServicesOutlined },
  { label: 'Expiry-checked stock', Icon: EventAvailableOutlined },
]

// Shared by log in, sign up and verify OTP.
// Wide screens show the brand panel on the left. Small screens show only the form.
export function AuthLayout() {
  return (
    <Box sx={{ minHeight: '100dvh', display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: '1fr 1fr' } }}>
      <BrandPanel />
      <Box
        sx={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          px: { xs: 2, sm: 3 },
          pt: { xs: 3, sm: 4 },
          pb: { xs: 2, sm: 4 },
          bgcolor: { xs: 'background.paper', sm: 'background.default' },
        }}
      >
        <Box sx={{ display: { xs: 'flex', lg: 'none' }, mb: 3 }}>
          <Logo />
        </Box>
        <Box
          component="main"
          sx={{
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            flexGrow: { xs: 1, sm: 0 },
          }}
        >
          <Outlet />
        </Box>
        <Typography
          component="footer"
          sx={{ mt: { xs: 2, sm: 3 }, fontSize: 14, color: 'text.secondary', textAlign: 'center' }}
        >
          Demo project — not a real pharmacy.
        </Typography>
      </Box>
    </Box>
  )
}

function BrandPanel() {
  return (
    <Box
      component="aside"
      sx={{
        display: { xs: 'none', lg: 'flex' },
        flexDirection: 'column',
        justifyContent: 'space-between',
        px: 6,
        py: 4,
        bgcolor: 'tint.primary',
        borderRight: 1,
        borderColor: 'divider',
      }}
    >
      <Box sx={{ display: 'flex' }}>
        <Logo />
      </Box>

      <Box sx={{ my: 'auto', py: 4, maxWidth: 540 }}>
        <Typography sx={{ fontSize: 32, fontWeight: 700, lineHeight: 1.25 }}>
          Your trusted online pharmacy
        </Typography>
        <Typography sx={{ mt: 1.5, color: 'text.secondary' }}>
          Genuine medicines, pharmacist-reviewed prescriptions, and home care medical devices
          delivered with care.
        </Typography>
        <Box
          component="img"
          src={illustrationUrl}
          alt=""
          sx={{ display: 'block', mt: 3, width: '100%', maxWidth: 460, height: 'auto', borderRadius: '12px' }}
        />
      </Box>

      <Box
        component="ul"
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 3,
          m: 0,
          p: 0,
          pt: 2,
          listStyle: 'none',
          borderTop: 1,
          borderColor: 'input.border',
        }}
      >
        {trustPoints.map(({ label, Icon }) => (
          <Box component="li" key={label} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Icon aria-hidden sx={{ fontSize: 20, color: 'primary.main' }} />
            <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{label}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  )
}
