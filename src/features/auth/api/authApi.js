import { apiClient } from '../../../services/apiClient'

// isAuthCall: a 401 here is the answer, not a reason to refresh and retry.
const options = { isAuthCall: true }

export async function login(credentials) {
  const { data } = await apiClient.post('/auth/login', credentials, options)
  return data
}

export async function logout() {
  await apiClient.post('/auth/logout', null, options)
}

export async function changePassword(values) {
  await apiClient.post('/auth/change-password', values)
}
