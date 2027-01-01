import { createContext, useContext } from 'react'
import type { SignupOtp } from './authApi'
import type { SignupFormValues } from './schemas'
import type { SignupFieldError } from './signupErrors'

// What the sign-up page hands to the verify page. It includes the password,
// so it must stay in memory: never in Redux, the URL or browser storage.
export type SignupDraft = {
  values: SignupFormValues
  otp: SignupOtp
  // Set when the verify page finds a problem that must be fixed on the sign-up page.
  fieldErrors?: SignupFieldError[]
}

type SignupContextValue = {
  draft: SignupDraft | null
  setDraft: (draft: SignupDraft | null) => void
}

export const SignupContext = createContext<SignupContextValue | null>(null)

export function useSignupDraft(): SignupContextValue {
  const value = useContext(SignupContext)
  if (!value) throw new Error('useSignupDraft must be used inside SignupProvider')
  return value
}
