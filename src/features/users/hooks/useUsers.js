import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import * as usersApi from '../api/usersApi'

export function useUsers(params) {
  return useQuery({
    queryKey: ['users', 'list', params],
    queryFn: ({ signal }) => usersApi.fetchUsers(params, signal),
    placeholderData: keepPreviousData,
  })
}

export function useAssignableRoles(enabled) {
  return useQuery({
    queryKey: ['users', 'assignable-roles'],
    queryFn: ({ signal }) => usersApi.fetchAssignableRoles(signal),
    enabled,
  })
}

function useUserMutation(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['users'] }),
        // Roles show how many users they have.
        queryClient.invalidateQueries({ queryKey: ['roles'] }),
      ]),
  })
}

export const useCreateUser = () => useUserMutation(usersApi.createUser)
export const useUpdateUser = () => useUserMutation(usersApi.updateUser)
export const useResetPassword = () => useUserMutation(usersApi.resetPassword)
