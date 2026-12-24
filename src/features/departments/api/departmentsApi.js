import { apiClient } from '../../../services/apiClient'

export async function fetchDepartments(params, signal) {
  const { data } = await apiClient.get('/departments', { params, signal })
  return data
}
