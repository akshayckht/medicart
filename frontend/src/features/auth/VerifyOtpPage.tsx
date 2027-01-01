import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import ArrowBack from '@mui/icons-material/ArrowBack'
import SmsOutlined from '@mui/icons-material/SmsOutlined'
import { Link as RouterLink, Navigate } from 'react-router'
import { AuthCard } from './AuthCard'
import { useSignupDraft } from './signupContext'
import { VerifyOtpForm } from './VerifyOtpForm'

// 9876543210 becomes "+91 98******10".
function maskMobile(mobile: string): string {
  return `+91 ${mobile.slice(0, 2)}******${mobile.slice(-2)}`
}

export function VerifyOtpPage() {
  const { draft } = useSignupDraft()

  // Opened directly or reloaded: there is no form data, so start again.
  if (!draft) return <Navigate to="/signup" replace />

  return (
    <AuthCard
      title="Verify your mobile number"
      subtitle={
        <>
          Enter the 6-digit code sent to{' '}
          <Box component="span" sx={{ fontWeight: 600, color: 'text.primary', whiteSpace: 'nowrap' }}>
            {maskMobile(draft.values.mobile)}
          </Box>{' '}
          <Link
            component={RouterLink}
            to="/signup"
            underline="hover"
            sx={{ fontSize: 14, fontWeight: 600, whiteSpace: 'nowrap' }}
          >
            Change number
          </Link>
        </>
      }
      maxWidth={420}
      header={
        <>
          <BackLink />
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 56,
              height: 56,
              mb: 2,
              borderRadius: '50%',
              bgcolor: 'tint.primary',
              color: 'primary.main',
            }}
          >
            <SmsOutlined aria-hidden sx={{ fontSize: 28 }} />
          </Box>
        </>
      }
    >
      <VerifyOtpForm draft={draft} />
    </AuthCard>
  )
}

// On phones this is only an arrow, beside the logo at the top of the page.
function BackLink() {
  return (
    <Link
      component={RouterLink}
      to="/signup"
      aria-label="Back"
      underline="none"
      sx={{
        position: { xs: 'absolute', sm: 'static' },
        top: 20,
        left: 4,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: 'flex-start',
        gap: 0.5,
        width: { xs: 48, sm: 'auto' },
        height: { xs: 48, sm: 'auto' },
        mb: { xs: 0, sm: 3 },
        fontSize: 14,
        fontWeight: 600,
        color: { xs: 'text.primary', sm: 'text.secondary' },
      }}
    >
      <ArrowBack aria-hidden sx={{ fontSize: { xs: 24, sm: 20 } }} />
      <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
        Back
      </Box>
    </Link>
  )
}
