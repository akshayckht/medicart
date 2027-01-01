import { useEffect, useId, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm, useWatch } from 'react-hook-form'
import type { UseFormSetError } from 'react-hook-form'
import { Link as RouterLink, useNavigate } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import InputAdornment from '@mui/material/InputAdornment'
import Link from '@mui/material/Link'
import { getGeneralErrorMessage, normalizeError } from '../../app/apiError'
import type { ApiError } from '../../app/apiError'
import { FieldError } from '../../ui/atoms/FieldError'
import { FormField } from '../../ui/molecules/FormField'
import { PasswordField } from '../../ui/molecules/PasswordField'
import { useSendSignupOtpMutation } from './authApi'
import { PasswordChecklist } from './PasswordChecklist'
import { RateLimitAlert } from './RateLimitAlert'
import { signupSchema } from './schemas'
import type { SignupFormValues } from './schemas'
import { useSignupDraft } from './signupContext'
import { getSignupFieldErrors } from './signupErrors'
import type { SignupFieldError } from './signupErrors'
import { useSecondsLeft } from './useSecondsLeft'

const emptyForm: SignupFormValues = {
  fullName: '',
  email: '',
  mobile: '',
  password: '',
  confirmPassword: '',
  acceptTerms: false,
}

// Keeps only the digits, so "+91 98765 43210" can be pasted.
function toMobileDigits(value: string): string {
  const digits = value.replace(/\D/g, '')
  const withoutCountryCode = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits
  return withoutCountryCode.slice(0, 10)
}

// Puts each message under its field and moves the focus to the first one.
function showFieldErrors(
  fieldErrors: SignupFieldError[],
  setError: UseFormSetError<SignupFormValues>,
) {
  fieldErrors.forEach(({ name, type, message }, index) => {
    setError(name, { type, message }, { shouldFocus: index === 0 })
  })
}

export function SignupForm() {
  const navigate = useNavigate()
  const { draft, setDraft } = useSignupDraft()
  const [sendOtp] = useSendSignupOtpMutation()
  const [generalError, setGeneralError] = useState<string | null>(null)
  const [retryAt, setRetryAt] = useState(0)
  const secondsLeft = useSecondsLeft(retryAt)
  const termsErrorId = useId()

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    // Coming back from the verify page? Then fill the form in again.
    defaultValues: draft?.values ?? emptyForm,
  })
  const password = useWatch({ control, name: 'password' })

  // The verify page may send the user back here with errors to show.
  useEffect(() => {
    if (draft?.fieldErrors) showFieldErrors(draft.fieldErrors, setError)
  }, [draft, setError])

  // Runs only when every field has passed the schema.
  async function onSubmit(values: SignupFormValues) {
    setGeneralError(null)
    const result = await sendOtp({ email: values.email, mobile: values.mobile })

    if (result.error) {
      showError(normalizeError(result.error))
      return
    }
    setDraft({ values, otp: result.data })
    navigate('/signup/verify')
  }

  function showError(error: ApiError) {
    const fieldErrors = getSignupFieldErrors(error)
    if (fieldErrors.length > 0) {
      showFieldErrors(fieldErrors, setError)
    } else if (error.code === 'RATE_LIMITED' && error.retryAt) {
      setRetryAt(error.retryAt)
    } else {
      setGeneralError(getGeneralErrorMessage(error))
    }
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
        name="fullName"
        label="Full name"
        autoComplete="name"
        placeholder="Enter your full name"
      />
      <FormField
        control={control}
        name="email"
        label="Email address"
        type="email"
        autoComplete="email"
        placeholder="name@example.com"
        errorAction={
          errors.email?.type === 'registered' && (
            <Link component={RouterLink} to="/login" sx={{ fontWeight: 600 }}>
              Log in instead
            </Link>
          )
        }
      />
      <FormField
        control={control}
        name="mobile"
        label="Mobile number"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        placeholder="98765 43210"
        hint="We'll send a 6-digit OTP to verify this number"
        format={toMobileDigits}
        startAdornment={
          <InputAdornment
            position="start"
            sx={{
              height: '100%',
              maxHeight: 'none',
              ml: '-14px',
              mr: 2,
              px: 2,
              bgcolor: 'background.default',
              borderRight: 1,
              borderColor: 'divider',
              borderRadius: '8px 0 0 8px',
            }}
          >
            +91
          </InputAdornment>
        }
      />
      <div>
        <PasswordField
          control={control}
          name="password"
          label="Password"
          autoComplete="new-password"
          placeholder="Create a strong password"
          alsoCheck="confirmPassword"
        />
        <PasswordChecklist password={password} />
      </div>
      <FormField
        control={control}
        name="confirmPassword"
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        placeholder="Re-enter your password"
      />
      <Controller
        control={control}
        name="acceptTerms"
        render={({ field, fieldState: { error } }) => (
          <div>
            <FormControlLabel
              label="I agree to the Terms of Service and Privacy Policy"
              slotProps={{ typography: { sx: { fontSize: 14 } } }}
              control={
                <Checkbox
                  name={field.name}
                  checked={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  slotProps={{
                    input: {
                      ref: field.ref,
                      'aria-invalid': Boolean(error),
                      'aria-describedby': error && termsErrorId,
                    },
                  }}
                />
              }
            />
            {error && <FieldError id={termsErrorId}>{error.message}</FieldError>}
          </div>
        )}
      />

      {generalError && <Alert severity="error">{generalError}</Alert>}
      {secondsLeft > 0 && <RateLimitAlert secondsLeft={secondsLeft} />}

      <Button
        type="submit"
        variant="contained"
        size="large"
        fullWidth
        loading={isSubmitting}
        disabled={secondsLeft > 0}
      >
        Send OTP & continue
      </Button>
    </Box>
  )
}
