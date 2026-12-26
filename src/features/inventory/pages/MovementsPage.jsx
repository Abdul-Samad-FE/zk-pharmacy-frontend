import { Button, Checkbox, Select, Space, Tabs, Tag } from 'antd'
import { useState } from 'react'

import { DataTable } from '../../../components/common/DataTable'
import { DateRangeFilter } from '../../../components/common/DateRangeFilter'
import { FilterBar } from '../../../components/common/FilterBar'
import { PageHeader } from '../../../components/common/PageHeader'
import { Panel } from '../../../components/common/Panel'
import { useListFilters } from '../../../hooks/useListFilters'
import { formatDateTime } from '../../../utils/dateTime'
import { formatAmount } from '../../../utils/money'
import { formatChange } from '../../../utils/numbers'
import { useAuth } from '../../auth/AuthContext'
import { CreditPayments } from '../components/CreditPayments'
import { PaymentModal } from '../components/PaymentModal'
import { PurchaseTag } from '../components/PurchaseTag'
import { ReverseModal } from '../components/ReverseModal'
import { useMovements } from '../hooks/useInventory'
import { batchName, kindOptions, MOVEMENT_GROUPS, MOVEMENT_KINDS } from '../movementKinds'
import { isPaid, vendorName } from '../purchases'

// Sales are corrected in Sales History.
const NOT_REVERSIBLE = ['reversal', ...MOVEMENT_GROUPS.sold.kinds]

const TABS = [
  { key: 'all', label: 'All' },
  ...Object.entries(MOVEMENT_GROUPS).map(([key, { label }]) => ({ key, label })),
  { key: 'payments', label: 'Credit Payments' },
]

const amountColumn = (title, field) => ({
  title,
  key: field,
  align: 'right',
  render: (_, { purchase }) => formatAmount(purchase?.[field]),
})

const PURCHASE_COLUMNS = [
  { title: 'Vendor', dataIndex: 'vendor', render: vendorName },
  amountColumn('Total cost', 'total_cost'),
  amountColumn('Paid', 'paid'),
  amountColumn('Balance', 'balance'),
]

const STOCK_COLUMNS = [
  { title: 'Before', dataIndex: 'previous_quantity', align: 'right' },
  { title: 'After', dataIndex: 'new_quantity', align: 'right' },
]

/** In the Counter and Credit tabs, the type and the balance are already shown. */
function Payment({ movement, short, onOpen }) {
  const { kind, purchase, purchase_type: type, reversed_by_id: cancelled } = movement
  if (!type) return kind === 'received' ? 'Not recorded' : '–'
  const isOwed = type === 'credit' && purchase && !cancelled && !isPaid(purchase)
  return (
    <Space size={8}>
      {!short && <PurchaseTag type={type} />}
      {!short && isOwed && `${formatAmount(purchase.balance)} left`}
      {purchase && (
        <Button size="small" onClick={() => onOpen(movement)}>
          Payment
        </Button>
      )}
    </Space>
  )
}

function Movements() {
  const { can } = useAuth()
  const { filters, page, setFilter, setFilters, setPage } = useListFilters(
    'group',
    'search',
    'kind',
    'unpaid',
    'date_from',
    'date_to',
  )
  const movements = useMovements({ ...filters, page, page_size: 20 })
  const { group, ...otherFilters } = filters
  const isFiltered = Object.values(otherFilters).some(Boolean)
  const kinds = MOVEMENT_GROUPS[group]?.kinds ?? Object.keys(MOVEMENT_KINDS)
  const isPurchases = group === 'counter' || group === 'credit'
  const [showing, setShowing] = useState(null)
  const [reversing, setReversing] = useState(null)

  const columns = [
    { title: 'Date', dataIndex: 'occurred_at', render: formatDateTime },
    { title: 'Product', dataIndex: ['product', 'name'] },
    { title: 'Batch', key: 'batch', render: (_, movement) => batchName(movement) },
    ...(isPurchases
      ? []
      : [{ title: 'Reason', dataIndex: 'kind', render: (kind) => MOVEMENT_KINDS[kind] }]),
    { title: 'Change', dataIndex: 'quantity', align: 'right', render: formatChange },
    ...(isPurchases ? PURCHASE_COLUMNS : STOCK_COLUMNS),
    {
      title: 'Payment',
      key: 'payment',
      render: (_, movement) => (
        <Payment movement={movement} short={isPurchases} onOpen={setShowing} />
      ),
    },
    { title: 'By', dataIndex: 'user_name' },
    {
      title: 'Reference and note',
      key: 'note',
      render: (_, { reference, note }) => [reference, note].filter(Boolean).join(': ') || '–',
    },
    ...(can('stock_adjustments.reverse')
      ? [
          {
            title: 'Actions',
            key: 'actions',
            render: (_, movement) => {
              if (movement.reversed_by_id) return <Tag>Cancelled</Tag>
              if (NOT_REVERSIBLE.includes(movement.kind)) return null
              return (
                <Button size="small" danger onClick={() => setReversing(movement)}>
                  Cancel entry
                </Button>
              )
            },
          },
        ]
      : []),
  ]

  return (
    <>
      <Panel flush>
        <FilterBar
          label="Search movements"
          placeholder={
            isPurchases ? 'Product, batch, vendor or reference' : 'Product, batch or reference'
          }
          search={filters.search}
          onSearch={(value) => setFilter('search', value)}
        >
          {!isPurchases && (
            <Select
              aria-label="Filter by reason"
              value={filters.kind}
              onChange={(value) => setFilter('kind', value)}
              options={[{ value: '', label: 'All reasons' }, ...kindOptions(...kinds)]}
            />
          )}
          {group === 'credit' && (
            <Checkbox
              checked={filters.unpaid === 'true'}
              onChange={(event) => setFilter('unpaid', event.target.checked ? 'true' : '')}
            >
              Only with a balance left
            </Checkbox>
          )}
          <DateRangeFilter filters={filters} onChange={setFilters} />
        </FilterBar>
        <DataTable
          query={movements}
          columns={columns}
          emptyText={isFiltered ? 'No movements match these filters' : 'No movements yet'}
          onPageChange={setPage}
        />
      </Panel>
      {showing && <PaymentModal movement={showing} onClose={() => setShowing(null)} />}
      {reversing && <ReverseModal movement={reversing} onClose={() => setReversing(null)} />}
    </>
  )
}

export function MovementsPage() {
  const { can } = useAuth()
  const { filters, setFilters } = useListFilters('group', 'search', 'date_from', 'date_to')
  const { group } = filters
  const mayViewPayments = can('reports.view') || can('inventory.manage')

  return (
    <>
      <PageHeader
        title="Stock Movements"
        description="Every stock change, newest first. A wrong entry can be cancelled, but not edited or deleted."
      />
      <Tabs
        activeKey={group || 'all'}
        items={TABS.filter(({ key }) => key !== 'payments' || mayViewPayments)}
        // The other filters differ between tabs. The search and the dates stay.
        onChange={(key) => setFilters({ group: key === 'all' ? '' : key })}
      />
      {group === 'payments' ? <CreditPayments /> : <Movements />}
    </>
  )
}
