import { api } from '../../app/api'

type SendSignupOtpRequest = {
  email: string
  mobile: string
}

// What the backend sends. Times are UTC text.
type SendSignupOtpResponse = {
  expiresAt: string
  resendAvailableAt: string
  attemptsAllowed: number
}

// What the screens use. Times are milliseconds on the browser's own clock.
export type SignupOtp = {
  expiresAt: number
  resendAvailableAt: number
  attemptsAllowed: number
}

type SignupRequest = {
  fullName: string
  email: string
  mobile: string
  password: string
  otp: string
}

type SignupResponse = {
  user: {
    id: string
    fullName: string
    email: string
    role: string
    status: string
    mobileVerified: boolean
    mustChangePassword: boolean
    hasPassword: boolean
  }
}

type LoginRequest = {
  email: string
  password: string
}

const authApi = api.injectEndpoints({
  endpoints: (build) => ({
    sendSignupOtp: build.mutation<SignupOtp, SendSignupOtpRequest>({
      query: (body) => ({ url: '/auth/signup/otp', method: 'POST', data: body }),
      // The user's clock may be wrong, so measure the wait with the server's clock
      // and then add that wait to the browser's clock.
      transformResponse: (response: SendSignupOtpResponse, meta) => {
        const now = Date.now()
        const serverTime = meta?.serverTime ?? now
        return {
          expiresAt: now + (Date.parse(response.expiresAt) - serverTime),
          resendAvailableAt: now + (Date.parse(response.resendAvailableAt) - serverTime),
          attemptsAllowed: response.attemptsAllowed,
        }
      },
    }),
    signup: build.mutation<SignupResponse, SignupRequest>({
      query: (body) => ({ url: '/auth/signup', method: 'POST', data: body }),
    }),
    // The backend does not have this endpoint yet, so the response type is unknown.
    login: build.mutation<unknown, LoginRequest>({
      query: (body) => ({ url: '/auth/login', method: 'POST', data: body }),
    }),
  }),
})

export const { useSendSignupOtpMutation, useSignupMutation, useLoginMutation } = authApi
