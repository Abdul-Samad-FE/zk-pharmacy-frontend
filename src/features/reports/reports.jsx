import { pharmacyToday } from '../../utils/dateTime'
import { formatAmount } from '../../utils/money'
import { formatChange, formatCount } from '../../utils/numbers'
import { batchName } from '../inventory/movementKinds'
import { ExpiryTag } from '../products/components/ExpiryTag'
import { StockLevel } from '../products/components/StockLevel'
import { EXPIRY_STATUSES, PRODUCT_TYPES, toOptions } from '../products/productOptions'
import { Totals } from './components/Totals'

const count = (title, dataIndex, render = formatCount) => ({
  title,
  dataIndex,
  align: 'right',
  render,
})

const productColumns = [
  { title: 'Product', dataIndex: 'name' },
  { title: 'Product code', dataIndex: 'product_code' },
]

const typeColumn = {
  title: 'Type',
  dataIndex: 'product_type',
  render: (type) => PRODUCT_TYPES[type],
}

const changeOrDash = (value) => (value === 0 ? '–' : formatChange(value))

/** Address in the browser -> how the report is loaded and shown. */
export const REPORTS = {
  'stock-value': {
    label: 'Stock value',
    path: '/reports/stock-value',
    description: 'What the units on the shelf cost, using the unit cost of each batch.',
    emptyText: 'No stock',
    columns: [
      ...productColumns,
      typeColumn,
      count('Units', 'quantity'),
      count('Value at cost', 'value', formatAmount),
      count('Of which expired or on hold', 'unusable_value', formatAmount),
      count('Units without a cost', 'units_without_cost'),
    ],
    renderTotals: ({ totals }) => (
      <Totals
        items={totals.map((total) => [
          `${PRODUCT_TYPES[total.product_type]} (${formatCount(total.products)} products)`,
          formatAmount(total.value),
          `${formatCount(total.quantity)} units`,
        ])}
      />
    ),
  },
  expiry: {
    label: 'Expiry',
    path: '/reports/expiry',
    description: 'Batches in stock, earliest expiry date first.',
    emptyText: 'No batches match',
    statusOptions: toOptions(EXPIRY_STATUSES, 'Expired or expiring soon'),
    columns: [
      { title: 'Product', dataIndex: ['product', 'name'] },
      { title: 'Product code', dataIndex: ['product', 'product_code'] },
      { title: 'Batch', key: 'batch', render: (_, batch) => batchName(batch) },
      { title: 'Expiry', key: 'expiry', render: (_, batch) => <ExpiryTag item={batch} /> },
      count('Units', 'quantity'),
      count('Value at cost', 'value', formatAmount),
    ],
    renderTotals: ({ total_quantity: units, total_value: value }) => (
      <Totals items={[['Value at cost', formatAmount(value), `${formatCount(units)} units`]]} />
    ),
  },
  'low-stock': {
    label: 'Low stock',
    path: '/reports/low-stock',
    description: 'Products at or below their minimum stock level.',
    emptyText: 'Everything is above its minimum',
    columns: [
      ...productColumns,
      typeColumn,
      {
        title: 'Usable stock',
        key: 'stock',
        render: (_, product) => <StockLevel product={product} />,
      },
      count('Minimum', 'minimum_stock'),
      {
        title: 'Below minimum by',
        key: 'shortage',
        align: 'right',
        render: (_, product) => formatCount(product.minimum_stock - product.usable_quantity),
      },
    ],
  },
  movements: {
    label: 'Stock changes',
    path: '/reports/movement-summary',
    description:
      'Units at the start and end of the period, and what changed. Reversed entries are left out.',
    emptyText: 'No stock moved in this period',
    // This month, unless other dates are chosen.
    get defaultPeriod() {
      const today = pharmacyToday()
      return { date_from: `${today.slice(0, 8)}01`, date_to: today }
    },
    columns: [
      ...productColumns,
      count('At the start', 'opening'),
      count('Added', 'added', changeOrDash),
      count('Issued', 'issued', changeOrDash),
      count('Damaged, expired, lost', 'written_off', changeOrDash),
      count('Count corrections', 'corrected', changeOrDash),
      count('At the end', 'closing'),
    ],
  },
}
