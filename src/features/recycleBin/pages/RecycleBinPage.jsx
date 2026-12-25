import { App, Button } from 'antd'

import { DataTable } from '../../../components/common/DataTable'
import { FilterBar } from '../../../components/common/FilterBar'
import { PageHeader } from '../../../components/common/PageHeader'
import { Panel } from '../../../components/common/Panel'
import { useListFilters } from '../../../hooks/useListFilters'
import { formatDateTime } from '../../../utils/dateTime'
import { formatAmount } from '../../../utils/money'
import { useDeletedSales, useRestoreSale } from '../hooks/useRecycleBin'

/** Deleted sales. Only a Super Admin can open it, and the API enforces that. */
export function RecycleBinPage() {
  const { message, modal } = App.useApp()
  const { filters, page, isFiltered, setFilter, setPage } = useListFilters('search')
  const sales = useDeletedSales({ ...filters, page, page_size: 20 })
  const restore = useRestoreSale()

  const restoreSale = async (sale) => {
    try {
      await restore.mutateAsync(sale.id)
      message.success(`Invoice ${sale.number} restored`)
      // The last row of a page leaves an empty page behind.
      if (page > 1 && sales.data.items.length === 1) setPage(page - 1)
    } catch (error) {
      // Stays open, because it can say which stock is missing.
      modal.error({ title: `Invoice ${sale.number} was not restored`, content: error.message })
    }
  }

  const confirmRestore = (sale) =>
    modal.confirm({
      title: `Restore invoice ${sale.number}?`,
      content:
        'It returns to Sales History and the sales reports with the same invoice number. Its items are taken out of stock again.',
      okText: 'Restore',
      onOk: () => restoreSale(sale),
    })

  const columns = [
    { title: 'Invoice #', dataIndex: 'number' },
    { title: 'Customer', dataIndex: 'customer_name', render: (name) => name ?? '–' },
    { title: 'Sale date', dataIndex: 'occurred_at', render: formatDateTime },
    { title: 'Total', dataIndex: 'total', align: 'right', render: formatAmount },
    { title: 'Deleted on', dataIndex: 'deleted_at', render: formatDateTime },
    { title: 'Deleted by', dataIndex: 'deleted_by' },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, sale) => (
        <Button
          size="small"
          aria-label={`Restore invoice ${sale.number}`}
          onClick={() => confirmRestore(sale)}
        >
          Restore
        </Button>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Restore / Recycle Bin"
        description="Deleted sales, last deleted first. They are in no sales list or report until they are restored."
      />
      <Panel flush>
        <FilterBar
          label="Search deleted sales"
          placeholder="Invoice number, customer or product"
          search={filters.search}
          onSearch={(value) => setFilter('search', value)}
        />
        <DataTable
          query={sales}
          columns={columns}
          emptyText={isFiltered ? 'No deleted sales match this search' : 'The Recycle Bin is empty'}
          onPageChange={setPage}
        />
      </Panel>
    </>
  )
}
