import { apiClient } from '../../../services/apiClient'

export async function fetchSummary(signal) {
  const { data } = await apiClient.get('/dashboard/summary', { signal })
  return data
}
