import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { fetchSettings, updateSettings } from '../api/settingsApi'

export function useSettings() {
  return useQuery({ queryKey: ['settings'], queryFn: ({ signal }) => fetchSettings(signal) })
}

export function useUpdateSettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateSettings,
    onSuccess: (data) => queryClient.setQueryData(['settings'], data),
  })
}
