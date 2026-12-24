import { Skeleton } from 'antd'
import { useParams } from 'react-router'

import { ErrorState } from '../../../components/feedback/ErrorState'
import { NotFound } from '../../../components/feedback/NotFound'
import { PlannedModule } from '../../../components/feedback/PlannedModule'
import { useActiveDepartments } from '../hooks/useDepartments'

export function DepartmentInventoryPage() {
  const { code } = useParams()
  const departments = useActiveDepartments()

  if (departments.isPending) return <Skeleton active />
  if (departments.isError) {
    return <ErrorState error={departments.error} onRetry={departments.refetch} />
  }
  const department = departments.data.items.find((d) => d.code === code)
  if (!department) return <NotFound />

  return (
    <PlannedModule
      title={department.name}
      phase="Phases 3 and 4"
      features={[
        `Products that belong to ${department.name}`,
        'Stock balances, low-stock and expiry indicators for this department',
      ]}
    />
  )
}
