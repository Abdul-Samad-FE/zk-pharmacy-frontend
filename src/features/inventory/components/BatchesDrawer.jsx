import { Button, Checkbox, Drawer, Space, Table, Tag } from 'antd'
import { useState } from 'react'
import styled from 'styled-components'

import { EmptyState } from '../../../components/feedback/EmptyState'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { formatAmount } from '../../../utils/money'
import { useAuth } from '../../auth/AuthContext'
import { ExpiryTag } from '../../products/components/ExpiryTag'
import { useBatches } from '../hooks/useInventory'
import { batchName } from '../movementKinds'

const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
`

/** Batches of one product, in the order in which they are issued. */
export function BatchesDrawer({ product, onAction, onClose }) {
  const { can } = useAuth()
  const [includeEmpty, setIncludeEmpty] = useState(false)
  const batches = useBatches({ productId: product.id, include_empty: includeEmpty })
  const canEdit = can('inventory.manage')
  const canAdjust = can('stock_adjustments.create')

  const columns = [
    {
      title: 'Batch',
      dataIndex: 'batch_number',
      render: (_, batch) => (
        <Space size={8}>
          {batchName(batch)}
          {batch.on_hold && <Tag color="warning">On hold</Tag>}
        </Space>
      ),
    },
    { title: 'Expiry', key: 'expiry', render: (_, batch) => <ExpiryTag item={batch} /> },
    { title: 'Quantity', dataIndex: 'quantity', align: 'right' },
    { title: 'Unit cost', dataIndex: 'unit_cost', align: 'right', render: formatAmount },
    ...(canEdit || canAdjust
      ? [
          {
            title: 'Actions',
            key: 'actions',
            render: (_, batch) => (
              <Space size={4}>
                {canEdit && (
                  <Button size="small" onClick={() => onAction('edit', batch)}>
                    Edit
                  </Button>
                )}
                {canAdjust && (
                  <Button size="small" onClick={() => onAction('count', batch)}>
                    Count
                  </Button>
                )}
                {canAdjust && batch.quantity > 0 && (
                  <Button size="small" danger onClick={() => onAction('remove', batch)}>
                    Remove
                  </Button>
                )}
              </Space>
            ),
          },
        ]
      : []),
  ]

  return (
    <Drawer open size="large" title={`Batches: ${product.name}`} onClose={onClose}>
      <Toolbar>
        <span>Stock at the top is issued first.</span>
        <Checkbox checked={includeEmpty} onChange={(e) => setIncludeEmpty(e.target.checked)}>
          Show empty batches
        </Checkbox>
      </Toolbar>
      {batches.isError ? (
        <ErrorState error={batches.error} onRetry={batches.refetch} />
      ) : (
        <Table
          size="small"
          rowKey="id"
          columns={columns}
          dataSource={batches.data}
          loading={batches.isPending}
          scroll={{ x: 'max-content' }}
          pagination={{ pageSize: 20, hideOnSinglePage: true, showSizeChanger: false }}
          locale={{ emptyText: batches.isPending ? ' ' : <EmptyState title="No stock" /> }}
        />
      )}
    </Drawer>
  )
}
