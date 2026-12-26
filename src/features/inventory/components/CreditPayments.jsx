import { Button, Tag } from 'antd'
import { useState } from 'react'

import { DataTable } from '../../../components/common/DataTable'
import { DateRangeFilter } from '../../../components/common/DateRangeFilter'
import { FilterBar } from '../../../components/common/FilterBar'
import { Panel } from '../../../components/common/Panel'
import { useListFilters } from '../../../hooks/useListFilters'
import { formatDateTime } from '../../../utils/dateTime'
import { formatAmount } from '../../../utils/money'
import { useAuth } from '../../auth/AuthContext'
import { ExportButton } from '../../reports/components/ExportButton'
import { useCreditPayments } from '../hooks/useInventory'
import { batchName } from '../movementKinds'
import { vendorName } from '../purchases'
import { CancelPaymentModal } from './CancelPaymentModal'

const noteOf = (payment) =>
  payment.cancelled_at
    ? `Cancelled by ${payment.cancelled_by}, ${formatDateTime(payment.cancelled_at)}: ${payment.cancel_reason}`
    : (payment.note ?? '–')

/** The tab with every payment for credit stock. */
export function CreditPayments() {
  const { can } = useAuth()
  const { filters, page, setFilter, setFilters, setPage } = useListFilters(
    'group',
    'search',
    'movement_id',
    'date_from',
    'date_to',
  )
  const { group: _, ...params } = filters
  const payments = useCreditPayments({ ...params, page, page_size: 20 })
  const isFiltered = Object.values(params).some(Boolean)
  const [cancelling, setCancelling] = useState(null)

  const columns = [
    { title: 'Date', dataIndex: 'occurred_at', render: formatDateTime },
    { title: 'Product', dataIndex: ['product', 'name'] },
    { title: 'Batch', key: 'batch', render: (_, payment) => batchName(payment) },
    { title: 'Vendor', dataIndex: 'vendor', render: vendorName },
    {
      title: 'Amount',
      dataIndex: 'amount',
      align: 'right',
      render: (amount, { counts }) =>
        counts ? formatAmount(amount) : <del>{formatAmount(amount)}</del>,
    },
    {
      title: 'Received by',
      dataIndex: 'received_by',
      render: (name) => name ?? 'Not recorded',
    },
    {
      title: 'Payment',
      dataIndex: 'is_initial',
      render: (isInitial) => (isInitial ? 'First payment' : 'Later payment'),
    },
    { title: 'Recorded by', dataIndex: 'user_name' },
    { title: 'Note', key: 'note', render: (_, payment) => noteOf(payment) },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, payment) => {
        if (payment.cancelled_at) return <Tag>Cancelled</Tag>
        if (!payment.counts) return <Tag>Stock entry cancelled</Tag>
        return (
          can('stock_adjustments.reverse') && (
            <Button size="small" danger onClick={() => setCancelling(payment)}>
              Cancel payment
            </Button>
          )
        )
      },
    },
  ]

  return (
    <Panel flush>
      <FilterBar
        label="Search payments"
        placeholder="Product, batch, vendor or receiver"
        search={filters.search}
        onSearch={(value) => setFilter('search', value)}
      >
        <DateRangeFilter filters={filters} onChange={setFilters} />
        <ExportButton path="/inventory/credit-payments" params={params} />
        {filters.movement_id && (
          <Button onClick={() => setFilter('movement_id', '')}>
            One stock entry only. Show all
          </Button>
        )}
      </FilterBar>
      <DataTable
        query={payments}
        columns={columns}
        emptyText={isFiltered ? 'No payments match these filters' : 'No payments yet'}
        onPageChange={setPage}
      />
      {cancelling && (
        <CancelPaymentModal payment={cancelling} onClose={() => setCancelling(null)} />
      )}
    </Panel>
  )
}
