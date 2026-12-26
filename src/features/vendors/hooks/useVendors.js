import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import * as vendorsApi from '../api/vendorsApi'

export function useVendors(params) {
  return useQuery({
    queryKey: ['vendors', params],
    queryFn: ({ signal }) => vendorsApi.fetchVendors(params, signal),
    placeholderData: keepPreviousData,
  })
}

function useVendorMutation(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    // Also after a failure, such as deleting a vendor that was just used. Stock entries
    // show the name of their vendor.
    onSettled: () =>
      Promise.all(
        ['vendors', 'inventory'].map((key) => queryClient.invalidateQueries({ queryKey: [key] })),
      ),
  })
}

export const useCreateVendor = () => useVendorMutation(vendorsApi.createVendor)
export const useUpdateVendor = () => useVendorMutation(vendorsApi.updateVendor)
export const useDeleteVendor = () => useVendorMutation(vendorsApi.deleteVendor)
