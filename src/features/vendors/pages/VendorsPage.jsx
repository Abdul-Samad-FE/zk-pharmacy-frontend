import { App, Button, Space } from 'antd'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { DataTable } from '../../../components/common/DataTable'
import { FilterBar } from '../../../components/common/FilterBar'
import { PageHeader } from '../../../components/common/PageHeader'
import { Panel } from '../../../components/common/Panel'
import { StatusFilter } from '../../../components/common/StatusFilter'
import { StatusTag } from '../../../components/common/StatusTag'
import { useListFilters } from '../../../hooks/useListFilters'
import { formatAmount } from '../../../utils/money'
import { useAuth } from '../../auth/AuthContext'
import { VendorFormModal } from '../components/VendorFormModal'
import { useDeleteVendor, useUpdateVendor, useVendors } from '../hooks/useVendors'

const creditOf = (vendor) =>
  `/inventory/movements?group=credit&unpaid=true&search=${encodeURIComponent(vendor.name)}`

export function VendorsPage() {
  const { can } = useAuth()
  const { message, modal } = App.useApp()
  const { filters, page, isFiltered, setFilter, setPage } = useListFilters('search', 'is_active')
  const vendors = useVendors({ ...filters, page, page_size: 20 })
  const update = useUpdateVendor()
  const remove = useDeleteVendor()
  // { vendor? } while the form is open
  const [dialog, setDialog] = useState(null)

  const setActive = async (vendor, active) => {
    try {
      await update.mutateAsync({ id: vendor.id, is_active: active })
      message.success(`${vendor.name} ${active ? 'activated' : 'deactivated'}`)
    } catch (error) {
      message.error(error.message)
    }
  }

  const deleteVendor = async (vendor) => {
    try {
      await remove.mutateAsync(vendor.id)
      message.success(`${vendor.name} deleted`)
      // The last row of a page leaves an empty page behind.
      if (page > 1 && vendors.data.items.length === 1) setPage(page - 1)
    } catch (error) {
      message.error(error.message)
    }
  }

  const confirm = (title, content, okText, onOk) =>
    modal.confirm({ title, content, okText, okButtonProps: { danger: true }, onOk })

  const renderActions = (_, vendor) => (
    <Space size={4}>
      <Button size="small" onClick={() => setDialog({ vendor })}>
        Edit
      </Button>
      {vendor.is_active ? (
        <Button
          size="small"
          onClick={() =>
            confirm(
              `Deactivate ${vendor.name}?`,
              'It can no longer be chosen for new stock. You can activate it again.',
              'Deactivate',
              () => setActive(vendor, false),
            )
          }
        >
          Deactivate
        </Button>
      ) : (
        <Button size="small" onClick={() => setActive(vendor, true)}>
          Activate
        </Button>
      )}
      {vendor.can_delete && (
        <Button
          size="small"
          danger
          onClick={() =>
            confirm(
              `Delete ${vendor.name}?`,
              'No stock was bought from this vendor. It cannot be brought back.',
              'Delete',
              () => deleteVendor(vendor),
            )
          }
        >
          Delete
        </Button>
      )}
    </Space>
  )

  const columns = [
    { title: 'Vendor', dataIndex: 'name' },
    { title: 'Address', dataIndex: 'address', render: (address) => address ?? '–' },
    {
      title: 'Credit still owed',
      dataIndex: 'outstanding',
      align: 'right',
      render: (amount, vendor) =>
        amount === '0.00' || !can('inventory.view') ? (
          formatAmount(amount)
        ) : (
          <Link to={creditOf(vendor)}>{formatAmount(amount)}</Link>
        ),
    },
    { title: 'Status', dataIndex: 'is_active', render: (active) => <StatusTag active={active} /> },
    { title: 'Actions', key: 'actions', render: renderActions },
  ]

  return (
    <>
      <PageHeader
        title="Vendors"
        description="Who you buy stock from. A vendor with stock entries is deactivated, not deleted, to keep the history."
        extra={
          <Button
            type="primary"
            icon={<Plus size={16} aria-hidden />}
            onClick={() => setDialog({})}
          >
            New vendor
          </Button>
        }
      />
      <Panel flush>
        <FilterBar
          label="Search vendors"
          placeholder="Name or address"
          search={filters.search}
          onSearch={(value) => setFilter('search', value)}
        >
          <StatusFilter
            value={filters.is_active}
            onChange={(value) => setFilter('is_active', value)}
          />
        </FilterBar>
        <DataTable
          query={vendors}
          columns={columns}
          emptyText={isFiltered ? 'No vendors match these filters' : 'No vendors yet'}
          onPageChange={setPage}
        />
      </Panel>
      {dialog && <VendorFormModal vendor={dialog.vendor} onClose={() => setDialog(null)} />}
    </>
  )
}
