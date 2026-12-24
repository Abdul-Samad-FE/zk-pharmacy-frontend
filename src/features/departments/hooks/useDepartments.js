import { keepPreviousData, useQuery } from '@tanstack/react-query'

import { useAuth } from '../../auth/AuthContext'
import { fetchDepartments } from '../api/departmentsApi'

export function useDepartments(params, options) {
  return useQuery({
    ...options,
    queryKey: ['departments', params],
    queryFn: ({ signal }) => fetchDepartments(params, signal),
    placeholderData: keepPreviousData,
  })
}

/** Departments shown in the navigation and on the dashboard. */
export function useActiveDepartments() {
  const { can } = useAuth()
  return useDepartments(
    { is_active: true, page_size: 100 },
    { enabled: can('departments.view') },
  )
}
