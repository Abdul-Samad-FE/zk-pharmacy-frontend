import { apiClient } from '../../../services/apiClient'

export async function fetchSettings(signal) {
  const { data } = await apiClient.get('/settings', { signal })
  return data
}

export async function updateSettings(values) {
  const { data } = await apiClient.patch('/settings', values)
  return data
}
