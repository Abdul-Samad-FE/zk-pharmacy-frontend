import { Skeleton } from 'antd'
import styled from 'styled-components'

import { PageHeader } from '../../../components/common/PageHeader'
import { Panel } from '../../../components/common/Panel'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { formatDateTime } from '../../../utils/dateTime'
import { useAuth } from '../../auth/AuthContext'
import { MOVEMENT_KINDS } from '../../inventory/movementKinds'
import { ExpiryTag } from '../../products/components/ExpiryTag'
import { StockLevel } from '../../products/components/StockLevel'
import { RowList } from '../components/RowList'
import { SummaryStrip } from '../components/SummaryStrip'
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

function figuresOf(summary, can) {
  const products = (query = '') =>
    can('products.view') ? `/inventory/products?is_active=true${query}` : undefined
  const stock = (query = '') =>
    can('inventory.view') ? `/inventory/stock${query}` : undefined
  return [
    { label: 'Total Products', value: summary.total_products, to: products() },
    {
      label: 'Surgical Products',
      value: summary.surgical_products,
      to: products('&product_type=surgical'),
    },
    { label: 'Other Products', value: summary.other_products, to: products('&product_type=other') },
    { label: 'Total Stock (units)', value: summary.total_stock, to: stock() },
    {
      label: 'Low or Out of Stock',
      value: summary.low_stock,
      tone: 'warning',
      to: stock('?stock_level=low_or_out'),
    },
    {
      label: 'Expiry Warning',
      value: summary.expiry_warning,
      tone: 'warning',
      to: stock('?expiry_status=warning'),
    },
    {
      label: 'Expiry Danger',
      value: summary.expiry_danger,
      tone: 'danger',
      to: stock('?expiry_status=danger'),
    },
    {
      label: 'Expired',
      value: summary.expired,
      tone: 'danger',
      to: stock('?expiry_status=expired'),
    },
  ]
}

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
          renderValue={(movement) =>
            movement.quantity > 0 ? `+${movement.quantity}` : `−${-movement.quantity}`
          }
        />
      </Panel>
    </Widgets>
  )
}

export function DashboardPage() {
  const { can } = useAuth()
  const summary = useSummary()

  return (
    <>
      <PageHeader title="Dashboard" description="Active products." extra={<SystemStatus />} />
      {summary.isPending && <Skeleton active />}
      {summary.isError && <ErrorState error={summary.error} onRetry={summary.refetch} />}
      {summary.data && (
        <>
          <SummaryStrip figures={figuresOf(summary.data, can)} />
          {can('inventory.view') && <StockPanels summary={summary.data} />}
        </>
      )}
    </>
  )
}
