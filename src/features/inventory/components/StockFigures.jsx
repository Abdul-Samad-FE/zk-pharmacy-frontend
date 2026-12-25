import { Skeleton } from 'antd'
import { Link } from 'react-router'

import { SummaryStrip } from '../../../components/common/SummaryStrip'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { formatAmount } from '../../../utils/money'
import { formatCount } from '../../../utils/numbers'
import { useStockSummary } from '../hooks/useInventory'

const list = (query) => `/inventory/stock${query}`

const figuresOf = (summary) => [
  { label: 'Total Products', value: summary.total_products, to: list('') },
  { label: 'Total Stock Quantity', value: summary.total_stock, hint: 'Units on the shelf' },
  {
    label: 'Medicine Stock',
    value: summary.medicine_stock,
    to: list('?product_type=other'),
    hint: 'Units of type Other',
  },
  {
    label: 'Surgical (OT) Stock',
    value: summary.surgical_stock,
    to: list('?product_type=surgical'),
    hint: 'Units of type Surgical',
  },
  {
    label: 'Low Stock Items',
    value: summary.low_stock,
    tone: 'warning',
    to: list('?stock_level=low_or_out'),
    hint: 'Products low or out of stock',
  },
  {
    label: 'Near Expiry Items',
    value: summary.near_expiry,
    tone: 'warning',
    hint: (
      <>
        <Link to={list('?expiry_status=danger')}>{formatCount(summary.expiry_danger)} Danger</Link>
        {', '}
        <Link to={list('?expiry_status=warning')}>
          {formatCount(summary.expiry_warning)} Warning
        </Link>
      </>
    ),
  },
  {
    label: 'Expired Stock Items',
    value: summary.expired,
    tone: 'danger',
    to: list('?expiry_status=expired'),
    hint: 'Products with expired stock',
  },
]

const creditFigures = (credit) => [
  {
    label: 'Credited Stock Quantity',
    value: credit.quantity,
    to: '/inventory/movements?group=credit',
    hint: 'Units received on credit',
  },
  {
    label: 'Credited Stock Value',
    value: formatAmount(credit.cost),
    hint: 'What those units cost',
  },
  {
    label: 'Outstanding Credit Balance',
    value: formatAmount(credit.outstanding),
    to: '/inventory/movements?group=credit&unpaid=true',
    hint: 'Still to be paid',
  },
]

/** The figures above the stock list. Most of them filter the list. */
export function StockFigures() {
  const summary = useStockSummary()
  if (summary.isPending) return <Skeleton active />
  if (summary.isError) return <ErrorState error={summary.error} onRetry={summary.refetch} />
  const { credit } = summary.data
  return (
    <>
      <SummaryStrip figures={figuresOf(summary.data)} />
      {credit && <SummaryStrip figures={creditFigures(credit)} columns={3} loan />}
    </>
  )
}
