import { apiClient } from '../../../services/apiClient'

export async function fetchDeletedSales(params, signal) {
  const { data } = await apiClient.get('/recycle-bin/sales', { params, signal })
  return data
}

export async function restoreSale(id) {
  await apiClient.post(`/recycle-bin/sales/${id}/restore`)
}
