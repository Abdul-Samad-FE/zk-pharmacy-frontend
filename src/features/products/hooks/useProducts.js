import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import * as productsApi from '../api/productsApi'

export function useProducts(params) {
  return useQuery({
    queryKey: ['products', params],
    queryFn: ({ signal }) => productsApi.fetchProducts(params, signal),
    placeholderData: keepPreviousData,
  })
}

function useProductMutation(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['products'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
        queryClient.invalidateQueries({ queryKey: ['inventory'] }),
        queryClient.invalidateQueries({ queryKey: ['vendors'] }),
      ]),
  })
}

export const useCreateProduct = () => useProductMutation(productsApi.createProduct)
export const useUpdateProduct = () => useProductMutation(productsApi.updateProduct)
