import Link from '@mui/material/Link'
import { Link as RouterLink } from 'react-router'
import { AuthCard } from './AuthCard'
import { SignupForm } from './SignupForm'

export function SignupPage() {
  return (
    <AuthCard
      title="Create your account"
      subtitle="It takes less than a minute"
      maxWidth={440}
      footer={
        <>
          Already have an account?{' '}
          <Link component={RouterLink} to="/login" underline="hover" sx={{ fontWeight: 600 }}>
            Log in
          </Link>
        </>
      }
    >
      <SignupForm />
    </AuthCard>
  )
}
