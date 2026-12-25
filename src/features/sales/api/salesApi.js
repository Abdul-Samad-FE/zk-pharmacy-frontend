import { apiClient } from '../../../services/apiClient'
import { SECTIONS } from '../sections'

const get = async (url, params, signal) => (await apiClient.get(url, { params, signal })).data
const post = async (url, values) => (await apiClient.post(url, values)).data
const base = (section) => SECTIONS[section].path

export const fetchSellable = (section, search, signal) =>
  get(`${base(section)}/products`, { search }, signal)
export const fetchSales = (section, params, signal) => get(base(section), params, signal)
export const fetchSale = (section, id, signal) => get(`${base(section)}/${id}`, undefined, signal)
export const createSale = ({ section, ...values }) => post(base(section), values)
export const deleteSale = async ({ section, id }) => {
  await apiClient.delete(`${base(section)}/${id}`)
}
export const returnItems = ({ section, id, ...values }) =>
  post(`${base(section)}/${id}/returns`, values)
