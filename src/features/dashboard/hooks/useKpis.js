import { keepPreviousData, useQuery } from '@tanstack/react-query'

import { fetchKpis } from '../api/dashboardApi'

export function useKpis(period) {
  return useQuery({
    queryKey: ['dashboard', 'kpis', period],
    queryFn: ({ signal }) => fetchKpis(period, signal),
    placeholderData: keepPreviousData,
    refetchInterval: 5 * 60_000,
  })
}
