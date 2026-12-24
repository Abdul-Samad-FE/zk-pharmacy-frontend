import { apiClient } from '../../../services/apiClient'

export async function fetchReadiness(signal) {
  const { data } = await apiClient.get('/health/ready', { signal })
  return data
}
