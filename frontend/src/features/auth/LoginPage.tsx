import Alert from '@mui/material/Alert'
import Link from '@mui/material/Link'
import { Link as RouterLink, useLocation } from 'react-router'
import { AuthCard } from './AuthCard'
import { LoginForm } from './LoginForm'

export function LoginPage() {
  const location = useLocation()

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Log in to continue"
      maxWidth={420}
      footer={
        <>
          New to MediCart?{' '}
          <Link component={RouterLink} to="/signup" underline="hover" sx={{ fontWeight: 600 }}>
            Create an account
          </Link>
        </>
      }
    >
      {/* Set by the verify page after a successful sign-up. */}
      {location.state?.accountCreated && (
        <Alert severity="success" role="status" sx={{ mb: 2 }}>
          Account created. Log in to continue.
        </Alert>
      )}
      <LoginForm />
    </AuthCard>
  )
}
