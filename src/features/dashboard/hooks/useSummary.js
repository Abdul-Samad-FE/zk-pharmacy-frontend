import { useQuery } from '@tanstack/react-query'

import { fetchSummary } from '../api/dashboardApi'

export function useSummary() {
  return useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: ({ signal }) => fetchSummary(signal),
  })
}
