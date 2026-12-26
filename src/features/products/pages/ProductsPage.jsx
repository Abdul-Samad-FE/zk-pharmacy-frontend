import { App, Button, Select, Space } from 'antd'
import { Plus } from 'lucide-react'
import { useState } from 'react'

import { DataTable } from '../../../components/common/DataTable'
import { FilterBar } from '../../../components/common/FilterBar'
import { PageHeader } from '../../../components/common/PageHeader'
import { Panel } from '../../../components/common/Panel'
import { StatusFilter } from '../../../components/common/StatusFilter'
import { StatusTag } from '../../../components/common/StatusTag'
import { useListFilters } from '../../../hooks/useListFilters'
import { formatAmount } from '../../../utils/money'
import { useAuth } from '../../auth/AuthContext'
import { AddStockModal } from '../../inventory/components/AddStockModal'
import { ExpiryTag } from '../components/ExpiryTag'
import { ProductFormModal } from '../components/ProductFormModal'
import { StockLevel } from '../components/StockLevel'
import { useProducts, useUpdateProduct } from '../hooks/useProducts'
import { EXPIRY_STATUSES, PRODUCT_TYPES, toOptions } from '../productOptions'

export function ProductsPage() {
  const { can } = useAuth()
  const { message, modal } = App.useApp()
  const canManage = can('products.manage')
  const canAddStock = can('inventory.manage')
  const { filters, page, isFiltered, setFilter, setPage } = useListFilters(
    'search',
    'product_type',
    'expiry_status',
    'is_active',
  )
  const products = useProducts({ ...filters, page, page_size: 20 })
  const update = useUpdateProduct()
  // { product? } while the form is open
  const [dialog, setDialog] = useState(null)
  // The product that stock is being added to
  const [stocking, setStocking] = useState(null)

  const setActive = async (product, active) => {
    try {
      await update.mutateAsync({ id: product.id, is_active: active })
      message.success(`${product.name} ${active ? 'activated' : 'deactivated'}`)
    } catch (error) {
      message.error(error.message)
    }
  }

  const confirmDeactivate = (product) =>
    modal.confirm({
      title: `Deactivate ${product.name}?`,
      content: 'Stock can no longer be added to it. You can activate it again.',
      okText: 'Deactivate',
      okButtonProps: { danger: true },
      onOk: () => setActive(product, false),
    })

  const renderActions = (_, product) => (
    <Space size={4}>
      {canAddStock && product.is_active && (
        <Button size="small" onClick={() => setStocking(product)}>
          Add stock
        </Button>
      )}
      {canManage && (
        <Button size="small" onClick={() => setDialog({ product })}>
          Edit
        </Button>
      )}
      {canManage && product.is_active && (
        <Button size="small" danger onClick={() => confirmDeactivate(product)}>
          Deactivate
        </Button>
      )}
      {canManage && !product.is_active && (
        <Button size="small" onClick={() => setActive(product, true)}>
          Activate
        </Button>
      )}
    </Space>
  )

  const columns = [
    { title: 'Product', dataIndex: 'name' },
    { title: 'Product code', dataIndex: 'product_code' },
    { title: 'Type', dataIndex: 'product_type', render: (type) => PRODUCT_TYPES[type] },
    {
      title: 'Usable stock',
      key: 'stock',
      render: (_, product) => <StockLevel product={product} />,
    },
    {
      title: 'Earliest expiry',
      key: 'expiry',
      render: (_, product) => <ExpiryTag item={product} />,
    },
    ...(canManage || canAddStock
      ? [
          {
            title: 'Purchase price',
            dataIndex: 'purchase_price',
            align: 'right',
            render: formatAmount,
          },
        ]
      : []),
    { title: 'Selling price', dataIndex: 'selling_price', align: 'right', render: formatAmount },
    { title: 'Status', dataIndex: 'is_active', render: (active) => <StatusTag active={active} /> },
    ...(canManage || canAddStock
      ? [{ title: 'Actions', key: 'actions', render: renderActions }]
      : []),
  ]

  return (
    <>
      <PageHeader
        title="Products"
        description="Add each product once, with its first stock. When more of it arrives, use Add stock."
        extra={
          canManage && (
            <Button
              type="primary"
              icon={<Plus size={16} aria-hidden />}
              onClick={() => setDialog({})}
            >
              New product
            </Button>
          )
        }
      />
      <Panel flush>
        <FilterBar
          label="Search products"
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
            aria-label="Filter by expiry"
            value={filters.expiry_status}
            onChange={(value) => setFilter('expiry_status', value)}
            options={toOptions(EXPIRY_STATUSES, 'Any expiry')}
          />
          <StatusFilter
            value={filters.is_active}
            onChange={(value) => setFilter('is_active', value)}
          />
        </FilterBar>
        <DataTable
          query={products}
          columns={columns}
          emptyText={isFiltered ? 'No products match these filters' : 'No products yet'}
          onPageChange={setPage}
        />
      </Panel>
      {dialog && (
        <ProductFormModal
          product={dialog.product}
          onAddStock={() => {
            setDialog(null)
            setStocking(dialog.product)
          }}
          onClose={() => setDialog(null)}
        />
      )}
      {stocking && <AddStockModal product={stocking} onClose={() => setStocking(null)} />}
    </>
  )
}
