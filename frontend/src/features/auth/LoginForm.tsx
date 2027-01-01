import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import { getGeneralErrorMessage, normalizeError } from '../../app/apiError'
import type { ApiError } from '../../app/apiError'
import { FormField } from '../../ui/molecules/FormField'
import { PasswordField } from '../../ui/molecules/PasswordField'
import { useLoginMutation } from './authApi'
import { RateLimitAlert } from './RateLimitAlert'
import { loginSchema } from './schemas'
import type { LoginFormValues } from './schemas'
import { useSecondsLeft } from './useSecondsLeft'

export function LoginForm() {
  const [login, { reset: resetLogin }] = useLoginMutation()
  const [formError, setFormError] = useState<string | null>(null)
  const [retryAt, setRetryAt] = useState(0)
  const secondsLeft = useSecondsLeft(retryAt)

  const {
    control,
    handleSubmit,
    setError,
    setFocus,
    formState: { isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  async function onSubmit(values: LoginFormValues) {
    setFormError(null)
    const result = await login(values)
    // The hook keeps the arguments, and so the password, until it is reset.
    resetLogin()

    if (result.error) {
      showError(normalizeError(result.error))
      return
    }
    // TODO: the backend has no login endpoint yet. When it does, keep the user
    // logged in here and go to the home page.
  }

  function showError(error: ApiError) {
    switch (error.code) {
      case 'INVALID_CREDENTIALS':
        // Never say which one is wrong: that would tell an attacker which emails exist.
        setFormError('Email or password is incorrect.')
        setFocus('email')
        return
      case 'RATE_LIMITED':
        if (error.retryAt) {
          setRetryAt(error.retryAt)
          return
        }
        break
      case 'VALIDATION_FAILED': {
        const fieldErrors = (['email', 'password'] as const).flatMap((name) => {
          const found = error.fieldErrors.find((fieldError) => fieldError.field === name)
          return found ? [{ name, message: found.message }] : []
        })
        fieldErrors.forEach(({ name, message }, index) => {
          setError(name, { type: 'server', message }, { shouldFocus: index === 0 })
        })
        if (fieldErrors.length > 0) return
        break
      }
    }
    setFormError(getGeneralErrorMessage(error))
  }

  return (
    <Box
      component="form"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
    >
      <FormField
        control={control}
        name="email"
        label="Email address"
        type="email"
        autoComplete="email"
        placeholder="name@example.com"
      />
      <PasswordField
        control={control}
        name="password"
        label="Password"
        autoComplete="current-password"
        placeholder="Enter your password"
      />

      {formError && <Alert severity="error">{formError}</Alert>}
      {secondsLeft > 0 && <RateLimitAlert secondsLeft={secondsLeft} />}

      <Button
        type="submit"
        variant="contained"
        size="large"
        fullWidth
        loading={isSubmitting}
        disabled={secondsLeft > 0}
        sx={{ mt: 1 }}
      >
        Log in
      </Button>
    </Box>
  )
}
