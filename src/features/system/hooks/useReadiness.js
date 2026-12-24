import { useQuery } from '@tanstack/react-query'

import { fetchReadiness } from '../api/systemApi'

export function useReadiness() {
  return useQuery({
    queryKey: ['system', 'readiness'],
    queryFn: ({ signal }) => fetchReadiness(signal),
    refetchInterval: 60_000,
  })
}
