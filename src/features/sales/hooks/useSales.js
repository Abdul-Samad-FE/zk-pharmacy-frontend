import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import * as salesApi from '../api/salesApi'

/** Always fresh, because stock and prices change on other computers. */
export const sellableQuery = (section, search) => ({
  queryKey: ['sales', section, 'products', search],
  queryFn: ({ signal }) => salesApi.fetchSellable(section, search, signal),
  staleTime: 0,
})

export function useSellable(section, search) {
  return useQuery({ ...sellableQuery(section, search), placeholderData: keepPreviousData })
}

export function useSales(section, params) {
  return useQuery({
    queryKey: ['sales', section, 'list', params],
    queryFn: ({ signal }) => salesApi.fetchSales(section, params, signal),
    placeholderData: keepPreviousData,
    staleTime: 0,
  })
}

export function useSale(section, id) {
  return useQuery({
    queryKey: ['sales', section, 'detail', id],
    queryFn: ({ signal }) => salesApi.fetchSale(section, id, signal),
    staleTime: 0,
  })
}

/** For anything that changes a sale, and with it the stock. */
export function useSalesMutation(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    // Also after a failure, which can mean that the stock or prices shown are out of date.
    onSettled: () =>
      Promise.all(
        ['sales', 'recycle-bin', 'inventory', 'products', 'dashboard'].map((key) =>
          queryClient.invalidateQueries({ queryKey: [key] }),
        ),
      ),
  })
}

export const useCreateSale = () => useSalesMutation(salesApi.createSale)
export const useDeleteSale = () => useSalesMutation(salesApi.deleteSale)
export const useReturnItems = () => useSalesMutation(salesApi.returnItems)
