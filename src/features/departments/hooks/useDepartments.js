import { keepPreviousData, useQuery } from '@tanstack/react-query'

import { fetchDepartments } from '../api/departmentsApi'

export function useDepartments(params) {
  return useQuery({
    queryKey: ['departments', params],
    queryFn: ({ signal }) => fetchDepartments(params, signal),
    placeholderData: keepPreviousData,
  })
}

/** Departments shown in the navigation and on the dashboard. */
export function useActiveDepartments() {
  return useDepartments({ is_active: true, page_size: 100 })
}
