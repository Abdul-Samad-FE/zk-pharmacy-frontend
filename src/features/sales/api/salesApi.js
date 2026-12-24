import { apiClient } from '../../../services/apiClient'

const get = async (url, params, signal) => (await apiClient.get(url, { params, signal })).data
const post = async (url, values) => (await apiClient.post(url, values)).data

export const fetchSellable = (search, signal) => get('/sales/products', { search }, signal)
export const fetchSales = (params, signal) => get('/sales', params, signal)
export const fetchSale = (id, signal) => get(`/sales/${id}`, undefined, signal)
export const createSale = (values) => post('/sales', values)
export const returnItems = ({ id, ...values }) => post(`/sales/${id}/returns`, values)
