import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Retrying cannot fix a 4xx response.
      retry: (failures, error) => failures < 1 && !(error.status >= 400 && error.status < 500),
    },
  },
})
