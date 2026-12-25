import { App, Button, Select, Space } from 'antd'
import { useEffect, useState } from 'react'

import { DataTable } from '../../../components/common/DataTable'
import { DateRangeFilter } from '../../../components/common/DateRangeFilter'
import { FilterBar } from '../../../components/common/FilterBar'
import { PageHeader } from '../../../components/common/PageHeader'
import { Panel } from '../../../components/common/Panel'
import { useListFilters } from '../../../hooks/useListFilters'
import { formatDateTime } from '../../../utils/dateTime'
import { formatAmount } from '../../../utils/money'
import { toOptions } from '../../products/productOptions'
import { SaleModal } from '../components/SaleModal'
import { useDeleteSale, useSale, useSales } from '../hooks/useSales'
import { PAYMENT_METHODS } from '../paymentMethods'
import { SECTIONS } from '../sections'

function OpenSale({ section, id, onClose }) {
  const { message } = App.useApp()
  const { data, error } = useSale(section, id)

  useEffect(() => {
    if (error) {
      message.error(error.message)
      onClose()
    }
  }, [error, message, onClose])

  return data ? <SaleModal sale={data} onClose={onClose} /> : null
}

export function SalesHistoryPage({ section }) {
  const texts = SECTIONS[section]
  const { message, modal } = App.useApp()
  const { filters, page, isFiltered, setFilter, setFilters, setPage } = useListFilters(
    'search',
    'payment_method',
    'date_from',
    'date_to',
  )
  const sales = useSales(section, { ...filters, page, page_size: 20 })
  const [openId, setOpenId] = useState(null)
  const deletion = useDeleteSale()

  const deleteSale = async ({ id, number }) => {
    try {
      await deletion.mutateAsync({ section, id })
      message.success(`Invoice ${number} moved to the Recycle Bin`)
      // The last row of a page leaves an empty page behind.
      if (page > 1 && sales.data.items.length === 1) setPage(page - 1)
    } catch (error) {
      message.error(error.message)
    }
  }

  const confirmDelete = (sale) =>
    modal.confirm({
      title: `Delete invoice ${sale.number}?`,
      content:
        'It moves to the Recycle Bin and leaves the sales reports. Its items go back into stock. A Super Admin can restore it.',
      okText: 'Delete',
      okButtonProps: { danger: true },
      onOk: () => deleteSale(sale),
    })

  const columns = [
    { title: 'Date', dataIndex: 'occurred_at', render: formatDateTime },
    { title: 'Invoice #', dataIndex: 'number' },
    { title: texts.customer, dataIndex: 'customer_name', render: (name) => name ?? '–' },
    {
      title: 'Payment',
      dataIndex: 'payment_method',
      render: (method) => PAYMENT_METHODS[method],
    },
    { title: 'Total', dataIndex: 'total', align: 'right', render: formatAmount },
    {
      title: 'Refunded',
      dataIndex: 'refunded',
      align: 'right',
      render: (refunded) => (refunded === '0.00' ? '–' : formatAmount(refunded)),
    },
    { title: 'By', dataIndex: 'user_name' },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, sale) => (
        <Space size={4}>
          <Button
            size="small"
            aria-label={`Open invoice ${sale.number}`}
            onClick={() => setOpenId(sale.id)}
          >
            Open
          </Button>
          {sale.can_delete && (
            <Button
              size="small"
              danger
              aria-label={`Delete invoice ${sale.number}`}
              onClick={() => confirmDelete(sale)}
            >
              Delete
            </Button>
          )}
        </Space>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title={texts.historyTitle}
        description={texts.historyDescription}
      />
      <Panel flush>
        <FilterBar
          label={`Search ${texts.historyTitle.toLowerCase()}`}
          placeholder={`Invoice number, ${texts.customer.toLowerCase()} or product`}
          search={filters.search}
          onSearch={(value) => setFilter('search', value)}
        >
          <Select
            aria-label="Filter by payment"
            value={filters.payment_method}
            onChange={(value) => setFilter('payment_method', value)}
            options={toOptions(PAYMENT_METHODS, 'All payments')}
          />
          <DateRangeFilter filters={filters} onChange={setFilters} />
        </FilterBar>
        <DataTable
          query={sales}
          columns={columns}
          emptyText={isFiltered ? 'Nothing matches these filters' : texts.emptyText}
          onPageChange={setPage}
        />
      </Panel>
      {openId && <OpenSale section={section} id={openId} onClose={() => setOpenId(null)} />}
    </>
  )
}
