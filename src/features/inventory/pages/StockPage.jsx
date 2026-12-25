import { Button, Select, Space } from 'antd'
import { useState } from 'react'

import { DataTable } from '../../../components/common/DataTable'
import { FilterBar } from '../../../components/common/FilterBar'
import { PageHeader } from '../../../components/common/PageHeader'
import { Panel } from '../../../components/common/Panel'
import { useListFilters } from '../../../hooks/useListFilters'
import { useAuth } from '../../auth/AuthContext'
import { ExpiryTag } from '../../products/components/ExpiryTag'
import { StockLevel } from '../../products/components/StockLevel'
import {
  EXPIRY_STATUSES,
  PRODUCT_TYPES,
  STOCK_FILTERS,
  toOptions,
} from '../../products/productOptions'
import { AddStockModal } from '../components/AddStockModal'
import { BatchesDrawer } from '../components/BatchesDrawer'
import { CountModal } from '../components/CountModal'
import { EditBatchModal } from '../components/EditBatchModal'
import { RemoveStockModal } from '../components/RemoveStockModal'
import { StockFigures } from '../components/StockFigures'
import { useStock } from '../hooks/useInventory'

const DIALOGS = {
  add: AddStockModal,
  remove: RemoveStockModal,
  count: CountModal,
  edit: EditBatchModal,
}

export function StockPage() {
  const { can } = useAuth()
  const { filters, page, isFiltered, setFilter, setPage } = useListFilters(
    'search',
    'product_type',
    'stock_level',
    'expiry_status',
  )
  const stock = useStock({ ...filters, page, page_size: 20 })
  const [drawerProduct, setDrawerProduct] = useState(null)
  // { type, product, batch? } while a dialog is open
  const [dialog, setDialog] = useState(null)
  const Dialog = dialog && DIALOGS[dialog.type]

  const columns = [
    { title: 'Product', dataIndex: 'name' },
    { title: 'Product code', dataIndex: 'product_code' },
    { title: 'Type', dataIndex: 'product_type', render: (type) => PRODUCT_TYPES[type] },
    {
      title: 'Usable stock',
      key: 'stock',
      render: (_, product) => <StockLevel product={product} />,
    },
    { title: 'Minimum', dataIndex: 'minimum_stock', align: 'right' },
    {
      title: 'Earliest expiry',
      key: 'expiry',
      render: (_, product) => <ExpiryTag item={product} />,
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, product) => (
        <Space size={4}>
          {can('inventory.manage') && (
            <Button size="small" onClick={() => setDialog({ type: 'add', product })}>
              Add
            </Button>
          )}
          {can('stock_adjustments.create') && (
            <Button
              size="small"
              disabled={product.stock_quantity === 0}
              onClick={() => setDialog({ type: 'remove', product })}
            >
              Remove
            </Button>
          )}
          <Button size="small" onClick={() => setDrawerProduct(product)}>
            Batches
          </Button>
        </Space>
      ),
    },
  ]

  return (
    <>
      <PageHeader title="Stock Overview" description="Active products and what is on the shelf." />
      <StockFigures />
      <Panel flush>
        <FilterBar
          label="Search stock"
          placeholder="Name, code or exact barcode"
          search={filters.search}
          onSearch={(value) => setFilter('search', value)}
        >
          <Select
            aria-label="Filter by type"
            value={filters.product_type}
            onChange={(value) => setFilter('product_type', value)}
            options={toOptions(PRODUCT_TYPES, 'All types')}
          />
          <Select
            aria-label="Filter by stock level"
            value={filters.stock_level}
            onChange={(value) => setFilter('stock_level', value)}
            options={toOptions(STOCK_FILTERS, 'Any stock level')}
          />
          <Select
            aria-label="Filter by expiry"
            value={filters.expiry_status}
            onChange={(value) => setFilter('expiry_status', value)}
            options={toOptions(EXPIRY_STATUSES, 'Any expiry')}
          />
        </FilterBar>
        <DataTable
          query={stock}
          columns={columns}
          emptyText={isFiltered ? 'No products match these filters' : 'No active products yet'}
          onPageChange={setPage}
        />
      </Panel>
      {drawerProduct && (
        <BatchesDrawer
          product={drawerProduct}
          onAction={(type, batch) => setDialog({ type, product: drawerProduct, batch })}
          onClose={() => setDrawerProduct(null)}
        />
      )}
      {Dialog && (
        <Dialog product={dialog.product} batch={dialog.batch} onClose={() => setDialog(null)} />
      )}
    </>
  )
}
