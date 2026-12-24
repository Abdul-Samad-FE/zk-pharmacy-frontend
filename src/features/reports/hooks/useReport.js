import { keepPreviousData, useQuery } from '@tanstack/react-query'

import { fetchReport } from '../api/reportsApi'

/** `path` is the address of the report in the API, such as /reports/expiry. */
export function useReport(path, params) {
  return useQuery({
    queryKey: ['reports', path, params],
    queryFn: ({ signal }) => fetchReport(path, params, signal),
    placeholderData: keepPreviousData,
    // Stock changes elsewhere in the application, so a report is always loaded again.
    staleTime: 0,
  })
}
