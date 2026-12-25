import { apiClient } from '../../../services/apiClient'

export async function fetchKpis(params, signal) {
  const { data } = await apiClient.get('/dashboard/kpis', { params, signal })
  return data
}

export async function fetchSummary(signal) {
  const { data } = await apiClient.get('/dashboard/summary', { signal })
  return data
}
