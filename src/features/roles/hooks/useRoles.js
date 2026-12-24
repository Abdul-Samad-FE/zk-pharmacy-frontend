import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import * as rolesApi from '../api/rolesApi'

export function useRoles(params) {
  return useQuery({
    queryKey: ['roles', 'list', params],
    queryFn: ({ signal }) => rolesApi.fetchRoles(params, signal),
  })
}

export function usePermissions() {
  return useQuery({
    queryKey: ['roles', 'permissions'],
    queryFn: ({ signal }) => rolesApi.fetchPermissions(signal),
  })
}

export function useUpdateRole() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: rolesApi.updateRole,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['roles'] }),
  })
}
