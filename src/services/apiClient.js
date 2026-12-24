import axios from 'axios'

import { API_BASE_URL } from '../constants/app'

/** Every failed request rejects with this, whatever went wrong. */
export class ApiError extends Error {
  constructor(message, { code = 'unknown', status, details = [], requestId } = {}) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
    this.details = details
    this.requestId = requestId
  }
}

export function toApiError(error) {
  if (error instanceof ApiError) return error
  const { response } = error
  const body = response?.data?.error
  if (body?.message) {
    return new ApiError(body.message, {
      code: body.code,
      status: response.status,
      details: body.details,
      requestId: body.request_id,
    })
  }
  if (response) {
    return new ApiError('The server returned an unexpected response. Try again shortly.', {
      code: 'unexpected_response',
      status: response.status,
    })
  }
  return new ApiError('Could not reach the server. Check your connection and try again.', {
    code: 'network_error',
  })
}

/** Leave out unset filters so they are not sent as empty strings. */
export function dropEmptyParams(config) {
  if (config.params) {
    config.params = Object.fromEntries(
      Object.entries(config.params).filter(([, v]) => v !== undefined && v !== null && v !== ''),
    )
  }
  return config
}

/** A static host answers unknown paths with index.html, which must not pass as API data. */
export function requireJson(response) {
  const type = String(response.headers['content-type'] ?? '')
  const expected = response.config?.isCsv ? 'csv' : 'json'
  if (response.status !== 204 && !type.includes(expected)) {
    throw new ApiError('The API address is not configured correctly.', { code: 'not_an_api' })
  }
  return response
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20_000,
  // Sends the HttpOnly refresh cookie when the API is on another subdomain.
  withCredentials: true,
})

/*
 * The JWT access token lives only in this module's memory: never in localStorage or
 * sessionStorage, where any injected script could read it. After a page reload the
 * HttpOnly refresh cookie, which scripts cannot read, is exchanged for a new one.
 */
let accessToken = null
let refreshing = null
const ignore = () => {}
let handlers = { onRefreshed: ignore, onEnded: ignore }

export function setAccessToken(token) {
  accessToken = token
}

/**
 * `onRefreshed(user)` runs after each token refresh, with current roles and permissions.
 * `onEnded()` runs when the server no longer accepts this session.
 */
export function setSessionHandlers({ onRefreshed = ignore, onEnded = ignore } = {}) {
  handlers = { onRefreshed, onEnded }
}

/** Get a new access token. Simultaneous callers share one request. */
export function refreshSession() {
  refreshing ??= apiClient
    .post('/auth/refresh', null, { isAuthCall: true })
    .then(({ data }) => {
      setAccessToken(data.access_token)
      handlers.onRefreshed(data.user)
      return data
    })
    .finally(() => {
      refreshing = null
    })
  return refreshing
}

apiClient.interceptors.request.use(dropEmptyParams)
apiClient.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`
  return config
})

apiClient.interceptors.response.use(requireJson, async (error) => {
  if (axios.isCancel(error)) throw error
  const { config, response } = error
  const canRetry = response?.status === 401 && config && !config.isAuthCall && !config.isRetry
  if (!canRetry) throw toApiError(error)

  try {
    await refreshSession()
  } catch (refreshError) {
    // Only a refusal ends the session. A network problem may pass.
    if (refreshError.status === 401) handlers.onEnded()
    throw refreshError
  }
  return apiClient.request({ ...config, isRetry: true })
})
