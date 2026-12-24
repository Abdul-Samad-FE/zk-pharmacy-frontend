import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import * as rolesApi from '../api/rolesApi'

export function useRoles(params) {
  return useQuery({
    queryKey: ['roles', 'list', params],
    queryFn: ({ signal }) => rolesApi.fetchRoles(params, signal),
    placeholderData: keepPreviousData,
  })
}

export function usePermissions() {
  return useQuery({
    queryKey: ['roles', 'permissions'],
    queryFn: ({ signal }) => rolesApi.fetchPermissions(signal),
  })
}

function useRoleMutation(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['roles'] }),
        // Users show role names.
        queryClient.invalidateQueries({ queryKey: ['users'] }),
      ]),
  })
}

export const useCreateRole = () => useRoleMutation(rolesApi.createRole)
export const useUpdateRole = () => useRoleMutation(rolesApi.updateRole)
export const useDeleteRole = () => useRoleMutation(rolesApi.deleteRole)
