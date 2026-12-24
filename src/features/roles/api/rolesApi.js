import { apiClient } from '../../../services/apiClient'

export async function fetchRoles(params, signal) {
  const { data } = await apiClient.get('/roles', { params, signal })
  return data
}

export async function fetchPermissions(signal) {
  const { data } = await apiClient.get('/permissions', { signal })
  return data
}

export async function updateRole({ id, ...values }) {
  const { data } = await apiClient.patch(`/roles/${id}`, values)
  return data
}
