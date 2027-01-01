import { z } from 'zod'

const messages = {
  fullName: 'Enter your full name',
  email: 'Enter a valid email address',
  mobile: 'Enter a valid 10-digit mobile number',
  password: 'Use 8 to 72 characters with at least one uppercase letter and one digit',
  confirmPassword: 'Passwords do not match',
  terms: 'Accept the terms to continue',
  code: 'Enter the 6-digit code',
  passwordRequired: 'Enter your password',
  passwordTooLong: 'Password can be at most 72 characters',
}

export const signupSchema = z
  .object({
    fullName: z.string().trim().min(1, messages.fullName).max(100, messages.fullName),
    email: z.email(messages.email).max(254, messages.email),
    mobile: z.string().regex(/^[6-9][0-9]{9}$/, messages.mobile),
    password: z.string().regex(/^(?=.*[A-Z])(?=.*[0-9]).{8,72}$/, messages.password),
    confirmPassword: z.string(),
    acceptTerms: z.boolean().refine((accepted) => accepted, messages.terms),
  })
  .refine((form) => form.password === form.confirmPassword, {
    path: ['confirmPassword'],
    error: messages.confirmPassword,
    // Without this, Zod skips the check while any other field is wrong.
    when: () => true,
  })

export type SignupFormValues = z.infer<typeof signupSchema>

// One string per box on the verify page.
export const otpSchema = z.object({
  code: z.array(z.string()).refine((boxes) => /^[0-9]{6}$/.test(boxes.join('')), messages.code),
})

export type OtpFormValues = z.infer<typeof otpSchema>

// Only checks that there is something to send. The sign-up password rule is left out
// on purpose: old passwords may not follow it, and hints would help an attacker.
export const loginSchema = z.object({
  email: z.email(messages.email).max(254, messages.email),
  password: z.string().min(1, messages.passwordRequired).max(72, messages.passwordTooLong),
})

export type LoginFormValues = z.infer<typeof loginSchema>
