import { keepPreviousData, useQuery } from '@tanstack/react-query'

import { useSalesMutation } from '../../sales/hooks/useSales'
import * as recycleBinApi from '../api/recycleBinApi'

export function useDeletedSales(params) {
  return useQuery({
    queryKey: ['recycle-bin', 'sales', params],
    queryFn: ({ signal }) => recycleBinApi.fetchDeletedSales(params, signal),
    placeholderData: keepPreviousData,
    staleTime: 0,
  })
}

export const useRestoreSale = () => useSalesMutation(recycleBinApi.restoreSale)
