import type { ApiError } from '../../app/apiError'

export type SignupFieldError = {
  name: 'fullName' | 'email' | 'mobile' | 'password'
  type: 'registered' | 'server'
  message: string
}

const serverFields = ['fullName', 'email', 'mobile', 'password'] as const

// Finds the errors that belong under a field of the sign-up page, in page order.
// An empty list means the error is about something else.
export function getSignupFieldErrors(error: ApiError): SignupFieldError[] {
  switch (error.code) {
    case 'EMAIL_ALREADY_REGISTERED':
      return [{ name: 'email', type: 'registered', message: 'This email already has an account.' }]
    case 'MOBILE_ALREADY_IN_USE':
      return [
        { name: 'mobile', type: 'server', message: 'This mobile number is used by another account.' },
      ]
    case 'VALIDATION_FAILED':
      return serverFields.flatMap((name) => {
        const found = error.fieldErrors.find((fieldError) => fieldError.field === name)
        return found ? [{ name, type: 'server' as const, message: found.message }] : []
      })
    default:
      return []
  }
}
