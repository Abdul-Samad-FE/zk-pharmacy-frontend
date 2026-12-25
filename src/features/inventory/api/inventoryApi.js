import { apiClient } from '../../../services/apiClient'

const get = async (url, params, signal) => (await apiClient.get(url, { params, signal })).data
const post = async (url, values) => (await apiClient.post(url, values)).data

export const fetchStock = (params, signal) => get('/inventory/stock', params, signal)

export const fetchStockSummary = (signal) => get('/inventory/summary', undefined, signal)

export const fetchBatches = ({ productId, ...params }, signal) =>
  get(`/inventory/products/${productId}/batches`, params, signal)

export const fetchMovements = (params, signal) => get('/inventory/movements', params, signal)

export const addStock = (values) => post('/inventory/stock-in', values)
export const removeStock = (values) => post('/inventory/stock-out', values)
export const recordCount = (values) => post('/inventory/counts', values)

export const reverseMovement = ({ id, ...values }) =>
  post(`/inventory/movements/${id}/reverse`, values)

export const fetchPayments = (movementId, signal) =>
  get(`/inventory/movements/${movementId}/payments`, undefined, signal)

export const recordPayment = ({ movementId, ...values }) =>
  post(`/inventory/movements/${movementId}/payments`, values)

export const cancelPayment = ({ id, ...values }) =>
  post(`/inventory/payments/${id}/cancel`, values)

export const updateBatch = async ({ id, ...values }) =>
  (await apiClient.patch(`/inventory/batches/${id}`, values)).data
