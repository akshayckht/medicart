import { isAxiosError } from 'axios'
import { z } from 'zod'
import type { SerializedError } from '@reduxjs/toolkit'

// The one error shape that every screen works with.
// It never contains the request, because the request may hold a password.
export type ApiError = {
  code: string
  fieldErrors: { field: string; message: string }[]
  requestId?: string
  attemptsRemaining?: number
  // When the user may try again, in milliseconds on the browser's clock.
  retryAt?: number
}

// The parts of the backend's problem+json body that we use.
const problemSchema = z.object({
  code: z.string(),
  requestId: z.string().nullish(),
  errors: z.array(z.object({ field: z.string(), message: z.string() })).nullish(),
  attemptsRemaining: z.number().nullish(),
})

const unknownError: ApiError = { code: 'UNKNOWN', fieldErrors: [] }

// Turns an axios failure into an ApiError.
export function toApiError(error: unknown): ApiError {
  if (!isAxiosError(error) || !error.response) return unknownError

  const problem = problemSchema.safeParse(error.response.data)
  if (!problem.success) return unknownError

  const { code, requestId, errors, attemptsRemaining } = problem.data
  const retryAfterSeconds = Number(error.response.headers['retry-after'])

  return {
    code,
    fieldErrors: errors ?? [],
    requestId: requestId ?? undefined,
    attemptsRemaining: attemptsRemaining ?? undefined,
    retryAt: retryAfterSeconds > 0 ? Date.now() + retryAfterSeconds * 1000 : undefined,
  }
}

// RTK Query's own failures have a different shape. Treat those as unknown.
export function normalizeError(error: ApiError | SerializedError): ApiError {
  return 'fieldErrors' in error ? error : unknownError
}

// The message for no answer, a 500, or a code the screen does not know.
export function getGeneralErrorMessage(error: ApiError): string {
  const message = 'Something went wrong. Please try again.'
  return error.requestId ? `${message} (Request ID: ${error.requestId})` : message
}
