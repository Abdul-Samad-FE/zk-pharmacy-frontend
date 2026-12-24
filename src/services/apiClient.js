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
  if (response.status !== 204 && !type.includes('json')) {
    throw new ApiError('The API address is not configured correctly.', { code: 'not_an_api' })
  }
  return response
}

export const apiClient = axios.create({ baseURL: API_BASE_URL, timeout: 20_000 })

apiClient.interceptors.request.use(dropEmptyParams)
apiClient.interceptors.response.use(requireJson, (error) =>
  Promise.reject(axios.isCancel(error) ? error : toApiError(error)),
)
