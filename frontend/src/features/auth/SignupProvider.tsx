import { useState } from 'react'
import { Outlet } from 'react-router'
import { SignupContext } from './signupContext'
import type { SignupDraft } from './signupContext'

// Wraps only /signup and /signup/verify. When the user goes anywhere else,
// React removes this component and the password disappears with it.
export function SignupProvider() {
  const [draft, setDraft] = useState<SignupDraft | null>(null)

  return (
    <SignupContext value={{ draft, setDraft }}>
      <Outlet />
    </SignupContext>
  )
}
