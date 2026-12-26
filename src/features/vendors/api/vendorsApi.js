import { apiClient } from '../../../services/apiClient'

export const fetchVendors = async (params, signal) =>
  (await apiClient.get('/vendors', { params, signal })).data

export const createVendor = async (values) => (await apiClient.post('/vendors', values)).data

export const updateVendor = async ({ id, ...values }) =>
  (await apiClient.patch(`/vendors/${id}`, values)).data

export const deleteVendor = async (id) => {
  await apiClient.delete(`/vendors/${id}`)
}
