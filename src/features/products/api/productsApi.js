import { apiClient } from '../../../services/apiClient'

export async function fetchProducts(params, signal) {
  const { data } = await apiClient.get('/products', { params, signal })
  return data
}

export async function createProduct(values) {
  const { data } = await apiClient.post('/products', values)
  return data
}

export async function updateProduct({ id, ...values }) {
  const { data } = await apiClient.patch(`/products/${id}`, values)
  return data
}
