import { Skeleton } from 'antd'
import styled from 'styled-components'

import { PageHeader } from '../../../components/common/PageHeader'
import { Panel } from '../../../components/common/Panel'
import { EmptyState } from '../../../components/feedback/EmptyState'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { useAuth } from '../../auth/AuthContext'
import { ExpiringProducts } from '../components/ExpiringProducts'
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

function Figures({ summary, linked }) {
  const list = (query) => (linked ? `/inventory/products?is_active=true${query}` : undefined)
  return (
    <SummaryStrip
      figures={[
        { label: 'Total Products', value: summary.total_products, to: list('') },
        {
          label: 'Surgical Products',
          value: summary.surgical_products,
          to: list('&product_type=surgical'),
        },
        { label: 'Other Products', value: summary.other_products, to: list('&product_type=other') },
        // Stays without a value until the inventory module exists.
        { label: 'Low Stock' },
        {
          label: 'Expiry Warning',
          value: summary.expiry_warning,
          tone: 'warning',
          to: list('&expiry_status=warning'),
        },
        {
          label: 'Expiry Danger',
          value: summary.expiry_danger,
          tone: 'danger',
          to: list('&expiry_status=danger'),
        },
        {
          label: 'Expired',
          value: summary.expired,
          tone: 'danger',
          to: list('&expiry_status=expired'),
        },
        { label: 'Total Stock' },
      ]}
    />
  )
}

export function DashboardPage() {
  const { can } = useAuth()
  const summary = useSummary()
  const canViewProducts = can('products.view')

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Active products. Stock figures appear once inventory is added."
        extra={<SystemStatus />}
      />
      {summary.isPending && <Skeleton active />}
      {summary.isError && <ErrorState error={summary.error} onRetry={summary.refetch} />}
      {summary.data && (
        <>
          <Figures summary={summary.data} linked={canViewProducts} />
          <Widgets>
            {canViewProducts && (
              <Panel title="Expiring soonest" flush>
                <ExpiringProducts products={summary.data.expiring_products} />
              </Panel>
            )}
            <Panel title="Recent stock movements" flush>
              <EmptyState title="No movements yet" hint="Comes with the inventory module." />
            </Panel>
          </Widgets>
        </>
      )}
    </>
  )
}
