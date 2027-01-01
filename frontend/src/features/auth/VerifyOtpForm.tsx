import { useId, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import InfoOutlined from '@mui/icons-material/InfoOutlined'
import { getGeneralErrorMessage, normalizeError } from '../../app/apiError'
import type { ApiError } from '../../app/apiError'
import { FieldError } from '../../ui/atoms/FieldError'
import { OtpInput } from '../../ui/molecules/OtpInput'
import { useSendSignupOtpMutation, useSignupMutation } from './authApi'
import { RateLimitAlert } from './RateLimitAlert'
import { otpSchema } from './schemas'
import type { OtpFormValues } from './schemas'
import { useSignupDraft } from './signupContext'
import type { SignupDraft } from './signupContext'
import { getSignupFieldErrors } from './signupErrors'
import { useSecondsLeft } from './useSecondsLeft'

const emptyCode = ['', '', '', '', '', '']

// 84 becomes "01:24".
function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  return [minutes, seconds % 60].map((part) => String(part).padStart(2, '0')).join(':')
}

export function VerifyOtpForm({ draft }: { draft: SignupDraft }) {
  const navigate = useNavigate()
  const { setDraft } = useSignupDraft()
  const [signup, { reset: resetSignup }] = useSignupMutation()
  const [sendOtp, { isLoading: isResending }] = useSendSignupOtpMutation()
  const [notice, setNotice] = useState<string | null>(null)
  const [generalError, setGeneralError] = useState<string | null>(null)
  const [verifyRetryAt, setVerifyRetryAt] = useState(0)
  const [resendRetryAt, setResendRetryAt] = useState(0)
  const errorId = useId()

  const verifyWait = useSecondsLeft(verifyRetryAt)
  const resendLimitWait = useSecondsLeft(resendRetryAt)
  const resendWait = Math.max(useSecondsLeft(draft.otp.resendAvailableAt), resendLimitWait)
  const expiresIn = useSecondsLeft(draft.otp.expiresAt)
  const rateLimitWait = Math.max(verifyWait, resendLimitWait)

  const {
    control,
    handleSubmit,
    setError,
    clearErrors,
    setValue,
    setFocus,
    formState: { isSubmitting },
  } = useForm<OtpFormValues>({
    resolver: zodResolver(otpSchema),
    defaultValues: { code: emptyCode },
    // Do not complain about a half-typed code.
    reValidateMode: 'onSubmit',
  })

  async function onSubmit({ code }: OtpFormValues) {
    setNotice(null)
    setGeneralError(null)
    const { fullName, email, mobile, password } = draft.values
    const result = await signup({ fullName, email, mobile, password, otp: code.join('') })
    // The hook keeps the arguments, and so the password, until it is reset.
    resetSignup()

    if (result.error) {
      showError(normalizeError(result.error), setVerifyRetryAt)
      return
    }
    // Leaving /signup removes SignupProvider, and the form data with it.
    navigate('/login', { replace: true, state: { accountCreated: true } })
  }

  async function handleResend() {
    setNotice(null)
    setGeneralError(null)
    const { email, mobile } = draft.values
    const result = await sendOtp({ email, mobile })

    if (result.error) {
      showError(normalizeError(result.error), setResendRetryAt)
      return
    }
    setDraft({ values: draft.values, otp: result.data })
    setValue('code', emptyCode)
    clearErrors('code')
    setFocus('code')
    setNotice('We sent a new code.')
  }

  function showError(error: ApiError, setRetryAt: (time: number) => void) {
    const fieldErrors = getSignupFieldErrors(error)
    if (fieldErrors.length > 0) {
      // The problem is on the sign-up page, so take the user there.
      setDraft({ ...draft, fieldErrors })
      navigate('/signup')
      return
    }

    switch (error.code) {
      case 'OTP_INVALID':
        showCodeError(getWrongCodeMessage(error.attemptsRemaining))
        return
      case 'OTP_EXPIRED':
        showCodeError('This code has expired. Send a new code.')
        return
      case 'OTP_LOCKED':
        showCodeError('Too many wrong tries. Send a new code.')
        return
      case 'VALIDATION_FAILED':
        if (error.fieldErrors.some((fieldError) => fieldError.field === 'otp')) {
          showCodeError('Enter the 6-digit code')
          return
        }
        break
      case 'RATE_LIMITED':
        if (error.retryAt) {
          setRetryAt(error.retryAt)
          return
        }
        break
    }
    setGeneralError(getGeneralErrorMessage(error))
  }

  function showCodeError(message: string) {
    setValue('code', emptyCode)
    setError('code', { type: 'server', message }, { shouldFocus: true })
  }

  return (
    <Box
      component="form"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}
    >
      <div>
        <Controller
          control={control}
          name="code"
          render={({ field, fieldState: { error } }) => (
            <>
              <OtpInput
                label="6-digit verification code"
                value={field.value}
                onChange={(code) => {
                  field.onChange(code)
                  clearErrors('code')
                }}
                firstBoxRef={field.ref}
                hasError={Boolean(error)}
                errorId={errorId}
              />
              {error && <FieldError id={errorId}>{error.message}</FieldError>}
            </>
          )}
        />
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
            minHeight: 36,
            mt: 1,
            fontSize: 14,
            color: 'text.secondary',
          }}
        >
          Didn't get the code?
          {resendWait > 0 ? (
            <span>
              Resend in{' '}
              <Box
                component="span"
                sx={{ fontWeight: 600, color: 'text.primary', fontVariantNumeric: 'tabular-nums' }}
              >
                {formatTime(resendWait)}
              </Box>
            </span>
          ) : (
            <Button size="small" onClick={handleResend} loading={isResending} disabled={isSubmitting}>
              Resend OTP
            </Button>
          )}
        </Box>
      </div>

      {notice && (
        <Alert severity="success" role="status">
          {notice}
        </Alert>
      )}
      {generalError && <Alert severity="error">{generalError}</Alert>}
      {rateLimitWait > 0 && <RateLimitAlert secondsLeft={rateLimitWait} />}

      <Button
        type="submit"
        variant="contained"
        size="large"
        fullWidth
        loading={isSubmitting}
        disabled={verifyWait > 0 || isResending}
      >
        Verify & create account
      </Button>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
        <InfoOutlined aria-hidden sx={{ fontSize: 18 }} />
        <Typography sx={{ fontSize: 14 }}>
          {getExpiryMessage(expiresIn)} You get {draft.otp.attemptsAllowed} attempts per code.
        </Typography>
      </Box>
    </Box>
  )
}

function getWrongCodeMessage(attemptsRemaining?: number): string {
  if (attemptsRemaining === undefined) return 'Wrong code. Try again.'
  return `Wrong code. ${attemptsRemaining} ${attemptsRemaining === 1 ? 'try' : 'tries'} left.`
}

function getExpiryMessage(seconds: number): string {
  if (seconds === 0) return 'The code has expired.'
  const minutes = Math.ceil(seconds / 60)
  return `The code expires in ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}.`
}
