import styled from 'styled-components'

import { PageHeader } from '../../../components/common/PageHeader'
import { Panel } from '../../../components/common/Panel'
import { EmptyState } from '../../../components/feedback/EmptyState'
import { useAuth } from '../../auth/AuthContext'
import { useActiveDepartments } from '../../departments/hooks/useDepartments'
import { DepartmentSummary } from '../components/DepartmentSummary'
import { SummaryStrip } from '../components/SummaryStrip'
import { SystemStatus } from '../components/SystemStatus'

const Widgets = styled.div`
  display: grid;
  gap: 16px;
  align-items: start;

  ${({ theme }) => theme.desktop} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`

export function DashboardPage() {
  const { can } = useAuth()
  const departments = useActiveDepartments()
  // Values stay undefined until the product and inventory endpoints exist.
  const figures = [
    { label: 'Total Products' },
    ...(departments.data?.items ?? []).map(({ name }) => ({ label: `${name} Products` })),
    { label: 'Total Stock Items' },
    { label: 'Low Stock Items' },
    { label: 'Near Expiry Items' },
    { label: 'Expired Stock Items' },
  ]

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Product and stock figures appear once those modules are added."
        extra={<SystemStatus />}
      />
      <SummaryStrip figures={figures} />
      <Widgets>
        {can('departments.view') && (
          <Panel title="Inventory by department" flush>
            <DepartmentSummary />
          </Panel>
        )}
        <Panel title="Low-stock products" flush>
          <EmptyState title="No stock data yet" hint="Needs products and stock levels." />
        </Panel>
        <Panel title="Near-expiry products" flush>
          <EmptyState title="No batch data yet" hint="Needs batches with expiry dates." />
        </Panel>
        <Panel title="Recent stock movements" flush>
          <EmptyState title="No movements yet" hint="Needs opening stock or an adjustment." />
        </Panel>
        <Panel title="Recent system activity" flush>
          <EmptyState title="Not available yet" hint="Activity is being recorded. The report comes with reporting." />
        </Panel>
      </Widgets>
    </>
  )
}
