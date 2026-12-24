import { apiClient } from '../../../services/apiClient'

export async function fetchUsers(params, signal) {
  const { data } = await apiClient.get('/users', { params, signal })
  return data
}

export async function fetchAssignableRoles(signal) {
  const { data } = await apiClient.get('/users/assignable-roles', { signal })
  return data
}

export async function createUser(values) {
  const { data } = await apiClient.post('/users', values)
  return data
}

export async function updateUser({ id, ...values }) {
  const { data } = await apiClient.patch(`/users/${id}`, values)
  return data
}

export async function resetPassword({ id, password }) {
  await apiClient.post(`/users/${id}/reset-password`, { password })
}
