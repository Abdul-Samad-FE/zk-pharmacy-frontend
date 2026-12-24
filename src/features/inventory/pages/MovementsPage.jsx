import { Button, DatePicker, Select, Tag } from 'antd'
import dayjs from 'dayjs'
import { useState } from 'react'

import { DataTable } from '../../../components/common/DataTable'
import { FilterBar } from '../../../components/common/FilterBar'
import { PageHeader } from '../../../components/common/PageHeader'
import { Panel } from '../../../components/common/Panel'
import { useListFilters } from '../../../hooks/useListFilters'
import { formatDateTime } from '../../../utils/dateTime'
import { useAuth } from '../../auth/AuthContext'
import { toOptions } from '../../products/productOptions'
import { ReverseModal } from '../components/ReverseModal'
import { useMovements } from '../hooks/useInventory'
import { batchName, MOVEMENT_KINDS } from '../movementKinds'

const signed = (quantity) => (quantity > 0 ? `+${quantity}` : `−${-quantity}`)

export function MovementsPage() {
  const { can } = useAuth()
  const { filters, page, isFiltered, setFilter, setFilters, setPage } = useListFilters(
    'search',
    'kind',
    'date_from',
    'date_to',
  )
  const movements = useMovements({ ...filters, page, page_size: 20 })
  const [reversing, setReversing] = useState(null)

  const columns = [
    { title: 'Date', dataIndex: 'occurred_at', render: formatDateTime },
    { title: 'Product', dataIndex: ['product', 'name'] },
    { title: 'Batch', key: 'batch', render: (_, movement) => batchName(movement) },
    { title: 'Reason', dataIndex: 'kind', render: (kind) => MOVEMENT_KINDS[kind] },
    { title: 'Change', dataIndex: 'quantity', align: 'right', render: signed },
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
              if (movement.reversed_by_id) return <Tag>Reversed</Tag>
              if (movement.kind === 'reversal') return null
              return (
                <Button size="small" danger onClick={() => setReversing(movement)}>
                  Reverse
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
        description="Every stock change, newest first. Entries cannot be edited or deleted."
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
            options={toOptions(MOVEMENT_KINDS, 'All reasons')}
          />
          <DatePicker.RangePicker
            aria-label="Filter by date"
            format="DD MMM YYYY"
            allowEmpty={[true, true]}
            value={[filters.date_from, filters.date_to].map((day) => (day ? dayjs(day) : null))}
            onChange={(range) =>
              setFilters({
                date_from: range?.[0]?.format('YYYY-MM-DD') ?? '',
                date_to: range?.[1]?.format('YYYY-MM-DD') ?? '',
              })
            }
          />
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
