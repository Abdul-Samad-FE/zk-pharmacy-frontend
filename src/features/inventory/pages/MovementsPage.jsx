import { Button, Select, Tabs, Tag } from 'antd'
import { useState } from 'react'

import { DataTable } from '../../../components/common/DataTable'
import { DateRangeFilter } from '../../../components/common/DateRangeFilter'
import { FilterBar } from '../../../components/common/FilterBar'
import { PageHeader } from '../../../components/common/PageHeader'
import { Panel } from '../../../components/common/Panel'
import { useListFilters } from '../../../hooks/useListFilters'
import { formatDateTime } from '../../../utils/dateTime'
import { formatChange } from '../../../utils/numbers'
import { useAuth } from '../../auth/AuthContext'
import { ReverseModal } from '../components/ReverseModal'
import { useMovements } from '../hooks/useInventory'
import { batchName, kindOptions, MOVEMENT_GROUPS, MOVEMENT_KINDS } from '../movementKinds'

// Sales are corrected with a return in Sales History.
const NOT_REVERSIBLE = ['reversal', 'sold', 'sale_return']

const TABS = [
  { key: 'all', label: 'All' },
  ...Object.entries(MOVEMENT_GROUPS).map(([key, { label }]) => ({ key, label })),
]

export function MovementsPage() {
  const { can } = useAuth()
  const { filters, page, setFilter, setFilters, setPage } = useListFilters(
    'group',
    'search',
    'kind',
    'date_from',
    'date_to',
  )
  const movements = useMovements({ ...filters, page, page_size: 20 })
  const { group, ...otherFilters } = filters
  const isFiltered = Object.values(otherFilters).some(Boolean)
  const kinds = MOVEMENT_GROUPS[group]?.kinds ?? Object.keys(MOVEMENT_KINDS)
  const [reversing, setReversing] = useState(null)

  const columns = [
    { title: 'Date', dataIndex: 'occurred_at', render: formatDateTime },
    { title: 'Product', dataIndex: ['product', 'name'] },
    { title: 'Batch', key: 'batch', render: (_, movement) => batchName(movement) },
    { title: 'Reason', dataIndex: 'kind', render: (kind) => MOVEMENT_KINDS[kind] },
    { title: 'Change', dataIndex: 'quantity', align: 'right', render: formatChange },
    { title: 'Before', dataIndex: 'previous_quantity', align: 'right' },
    { title: 'After', dataIndex: 'new_quantity', align: 'right' },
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
      <PageHeader
        title="Stock Movements"
        description="Every stock change, newest first. A wrong entry can be cancelled, but not edited or deleted."
      />
      <Tabs
        activeKey={group || 'all'}
        items={TABS}
        // The reasons differ between tabs. The search and the dates stay.
        onChange={(key) => setFilters({ group: key === 'all' ? '' : key, kind: '' })}
      />
      <Panel flush>
        <FilterBar
          label="Search movements"
          placeholder="Product, batch or reference"
          search={filters.search}
          onSearch={(value) => setFilter('search', value)}
        >
          <Select
            aria-label="Filter by reason"
            value={filters.kind}
            onChange={(value) => setFilter('kind', value)}
            options={[{ value: '', label: 'All reasons' }, ...kindOptions(...kinds)]}
          />
          <DateRangeFilter filters={filters} onChange={setFilters} />
        </FilterBar>
        <DataTable
          query={movements}
          columns={columns}
          emptyText={isFiltered ? 'No movements match these filters' : 'No movements yet'}
          onPageChange={setPage}
        />
      </Panel>
      {reversing && <ReverseModal movement={reversing} onClose={() => setReversing(null)} />}
    </>
  )
}
