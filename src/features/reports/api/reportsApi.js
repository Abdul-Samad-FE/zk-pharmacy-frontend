import { apiClient } from '../../../services/apiClient'

export async function fetchReport(path, params, signal) {
  const { data } = await apiClient.get(path, { params, signal })
  return data
}

/** Downloads every row of a report as a CSV file. */
export async function downloadReport(path, params, fileName) {
  // Large reports can take longer than ordinary requests.
  const { data } = await apiClient.get(`${path}/export`, { params, isCsv: true, timeout: 120_000 })
  // Excel recognises UTF-8 only by the byte order mark.
  const url = URL.createObjectURL(new Blob(['\uFEFF', data], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  URL.revokeObjectURL(url)
}
