import { createApi } from '@reduxjs/toolkit/query/react'
import type { BaseQueryFn } from '@reduxjs/toolkit/query/react'
import axios from 'axios'
import { toApiError } from './apiError'
import type { ApiError } from './apiError'

type RequestArgs = {
  url: string
  method: 'GET' | 'POST'
  data?: unknown
}

// Extra information about a response: the server's clock, in milliseconds.
type ResponseMeta = { serverTime: number }

// RTK Query calls this function for every request.
// It must return either { data } or { error }, and never throw.
const axiosBaseQuery: BaseQueryFn<RequestArgs, unknown, ApiError, object, ResponseMeta> = async (
  { url, method, data },
  { signal },
) => {
  try {
    const response = await axios.request<unknown>({
      url: `/api/v1${url}`,
      method,
      data,
      signal,
      timeout: 15_000,
    })
    const serverTime = Date.parse(String(response.headers['date']))
    return {
      data: response.data,
      // If the Date header is missing, fall back to the browser's clock.
      meta: { serverTime: Number.isNaN(serverTime) ? Date.now() : serverTime },
    }
  } catch (error) {
    return { error: toApiError(error) }
  }
}

// Each feature adds its own endpoints to this with injectEndpoints.
export const api = createApi({
  reducerPath: 'api',
  baseQuery: axiosBaseQuery,
  endpoints: () => ({}),
})
