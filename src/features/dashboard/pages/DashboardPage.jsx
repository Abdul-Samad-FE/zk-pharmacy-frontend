import { Skeleton } from 'antd'
import styled from 'styled-components'

import { PageHeader } from '../../../components/common/PageHeader'
import { Panel } from '../../../components/common/Panel'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { formatDateTime } from '../../../utils/dateTime'
import { formatChange } from '../../../utils/numbers'
import { useAuth } from '../../auth/AuthContext'
import { MOVEMENT_KINDS } from '../../inventory/movementKinds'
import { ExpiryTag } from '../../products/components/ExpiryTag'
import { StockLevel } from '../../products/components/StockLevel'
import { KpiStrip } from '../components/KpiStrip'
import { RowList } from '../components/RowList'
import { SystemStatus } from '../components/SystemStatus'
import { useSummary } from '../hooks/useSummary'

const Widgets = styled.div`
  display: grid;
  gap: 16px;
  align-items: start;

  ${({ theme }) => theme.desktop} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`

function StockPanels({ summary }) {
  return (
    <Widgets>
      <Panel title="Expiring soonest" flush>
        <RowList
          items={summary.expiring_batches}
          emptyText="Nothing is close to expiry"
          renderName={(batch) => (
            <>
              {batch.product.name} <small>{batch.quantity} units</small>
            </>
          )}
          renderValue={(batch) => <ExpiryTag item={batch} />}
        />
      </Panel>
      <Panel title="Low or out of stock" flush>
        <RowList
          items={summary.low_stock_products}
          emptyText="Everything is above its minimum"
          renderName={(product) => product.name}
          renderValue={(product) => <StockLevel product={product} />}
        />
      </Panel>
      <Panel title="Recent stock movements" flush>
        <RowList
          items={summary.recent_movements}
          emptyText="No movements yet"
          renderName={(movement) => (
            <>
              {movement.product.name}{' '}
              <small>
                {MOVEMENT_KINDS[movement.kind]}, {formatDateTime(movement.occurred_at)}
              </small>
            </>
          )}
          renderValue={(movement) => formatChange(movement.quantity)}
        />
      </Panel>
    </Widgets>
  )
}

function StockAlerts() {
  const summary = useSummary()
  if (summary.isPending) return <Skeleton active />
  if (summary.isError) return <ErrorState error={summary.error} onRetry={summary.refetch} />
  return <StockPanels summary={summary.data} />
}

export function DashboardPage() {
  const { can } = useAuth()
  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Stock cost, sales and what needs attention."
        extra={<SystemStatus />}
      />
      <KpiStrip />
      {can('inventory.view') && <StockAlerts />}
    </>
  )
}
