import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import * as salesApi from '../api/salesApi'

/** Always fresh, because stock and prices change on other computers. */
export const sellableQuery = (search) => ({
  queryKey: ['sales', 'products', search],
  queryFn: ({ signal }) => salesApi.fetchSellable(search, signal),
  staleTime: 0,
})

export function useSellable(search) {
  return useQuery({ ...sellableQuery(search), placeholderData: keepPreviousData })
}

export function useSales(params) {
  return useQuery({
    queryKey: ['sales', 'list', params],
    queryFn: ({ signal }) => salesApi.fetchSales(params, signal),
    placeholderData: keepPreviousData,
    staleTime: 0,
  })
}

export function useSale(id) {
  return useQuery({
    queryKey: ['sales', 'detail', id],
    queryFn: ({ signal }) => salesApi.fetchSale(id, signal),
    staleTime: 0,
  })
}

function useSalesMutation(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    // Also after a failure, which can mean that the stock or prices shown are out of date.
    onSettled: () =>
      Promise.all(
        ['sales', 'inventory', 'products', 'dashboard'].map((key) =>
          queryClient.invalidateQueries({ queryKey: [key] }),
        ),
      ),
  })
}

export const useCreateSale = () => useSalesMutation(salesApi.createSale)
export const useReturnItems = () => useSalesMutation(salesApi.returnItems)
