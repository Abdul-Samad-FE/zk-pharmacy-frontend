import { App, Button, Select } from 'antd'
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
import { useSale, useSales } from '../hooks/useSales'
import { PAYMENT_METHODS } from '../paymentMethods'

function OpenSale({ id, onClose }) {
  const { message } = App.useApp()
  const { data, error } = useSale(id)

  useEffect(() => {
    if (error) {
      message.error(error.message)
      onClose()
    }
  }, [error, message, onClose])

  return data ? <SaleModal sale={data} onClose={onClose} /> : null
}

export function SalesHistoryPage() {
  const { filters, page, isFiltered, setFilter, setFilters, setPage } = useListFilters(
    'search',
    'payment_method',
    'date_from',
    'date_to',
  )
  const sales = useSales({ ...filters, page, page_size: 20 })
  const [openId, setOpenId] = useState(null)

  const columns = [
    { title: 'Date', dataIndex: 'occurred_at', render: formatDateTime },
    { title: 'Invoice #', dataIndex: 'number' },
    { title: 'Customer', dataIndex: 'customer_name', render: (name) => name ?? '–' },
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
        <Button size="small" aria-label={`Open invoice ${sale.number}`} onClick={() => setOpenId(sale.id)}>
          Open
        </Button>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Sales History"
        description="Completed sales, newest first. Open one to print it again or return items."
      />
      <Panel flush>
        <FilterBar
          label="Search sales"
          placeholder="Invoice number, customer or product"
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
          emptyText={isFiltered ? 'No sales match these filters' : 'No sales yet'}
          onPageChange={setPage}
        />
      </Panel>
      {openId && <OpenSale id={openId} onClose={() => setOpenId(null)} />}
    </>
  )
}
