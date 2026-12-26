import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import * as inventoryApi from '../api/inventoryApi'

export function useStock(params) {
  return useQuery({
    queryKey: ['inventory', 'stock', params],
    queryFn: ({ signal }) => inventoryApi.fetchStock(params, signal),
    placeholderData: keepPreviousData,
  })
}

export function useStockSummary() {
  return useQuery({
    queryKey: ['inventory', 'summary'],
    queryFn: ({ signal }) => inventoryApi.fetchStockSummary(signal),
  })
}

export function useBatches(params) {
  return useQuery({
    queryKey: ['inventory', 'batches', params],
    queryFn: ({ signal }) => inventoryApi.fetchBatches(params, signal),
  })
}

export function useMovements(params) {
  return useQuery({
    queryKey: ['inventory', 'movements', params],
    queryFn: ({ signal }) => inventoryApi.fetchMovements(params, signal),
    placeholderData: keepPreviousData,
  })
}

export function useCreditPayments(params) {
  return useQuery({
    queryKey: ['inventory', 'credit-payments', params],
    queryFn: ({ signal }) => inventoryApi.fetchCreditPayments(params, signal),
    placeholderData: keepPreviousData,
  })
}

function useStockMutation(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    // Also after a failure: "not enough stock" means the figures shown are out of date.
    onSettled: () =>
      Promise.all(
        ['inventory', 'products', 'vendors', 'dashboard'].map((key) =>
          queryClient.invalidateQueries({ queryKey: [key] }),
        ),
      ),
  })
}

export const useAddStock = () => useStockMutation(inventoryApi.addStock)
export const useRemoveStock = () => useStockMutation(inventoryApi.removeStock)
export const useRecordCount = () => useStockMutation(inventoryApi.recordCount)
export const useReverseMovement = () => useStockMutation(inventoryApi.reverseMovement)
export const useRecordPayment = () => useStockMutation(inventoryApi.recordPayment)
export const useCancelPayment = () => useStockMutation(inventoryApi.cancelPayment)
export const useUpdateBatch = () => useStockMutation(inventoryApi.updateBatch)
