import { Skeleton } from 'antd'
import styled from 'styled-components'

import { DateRangeFilter } from '../../../components/common/DateRangeFilter'
import { SummaryStrip } from '../../../components/common/SummaryStrip'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { useListFilters } from '../../../hooks/useListFilters'
import { formatDate, thisMonth } from '../../../utils/dateTime'
import { formatAmount } from '../../../utils/money'
import { formatCount } from '../../../utils/numbers'
import { useAuth } from '../../auth/AuthContext'
import { useKpis } from '../hooks/useKpis'

const PeriodBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  margin-bottom: 8px;
  color: ${({ theme }) => theme.color.textSecondary};
`

const units = (count) => `${formatCount(count)} units with no cost entered`

const periodText = ({ date_from: from, date_to: to }) =>
  from === to ? formatDate(from) : `${formatDate(from)} to ${formatDate(to)}`

const costFigures = (cost, period, { stockLink, reportLink }) => [
  {
    label: 'Total Stock Cost',
    value: formatAmount(cost.incoming),
    to: stockLink,
    hint: `Stock that came in, ${periodText(period)}${
      cost.incoming_without_cost ? `, except ${units(cost.incoming_without_cost)}` : ''
    }`,
  },
  {
    label: 'Total Remaining Stock Cost',
    value: formatAmount(cost.remaining),
    to: reportLink,
    hint: [
      'On the shelf now and can be sold.',
      cost.unusable !== '0.00' && `${formatAmount(cost.unusable)} more is expired or on hold.`,
      cost.units_without_cost > 0 && `Leaves out ${units(cost.units_without_cost)}.`,
    ]
      .filter(Boolean)
      .join(' '),
  },
]

const SECTION_NAMES = { general: 'General sales', cesarean: 'Cesarean Section' }

const salesFigure = (label, { count, amount, refunds }, hint, to) => ({
  label,
  value: formatCount(count),
  amount: formatAmount(amount),
  to,
  hint: refunds === '0.00' ? hint : `${hint}, after ${formatAmount(refunds)} refunded`,
})

/** `link` makes the address of the sales report from a first day until today. */
const salesFigures = (sales, today, link) => [
  {
    label: 'Total Sales Count',
    value: formatCount(sales.total_count),
    hint: sales.total_count
      ? sales.sections.map((section) => SECTION_NAMES[section]).join(' and ')
      : 'No sales recorded yet',
  },
  salesFigure("Today's Sales", sales.today, 'Completed today', link(today)),
  salesFigure(
    'Monthly Sales',
    sales.month,
    'Completed this month',
    link(`${today.slice(0, 8)}01`),
  ),
  salesFigure(
    'Annual Sales',
    sales.year,
    `Completed in ${today.slice(0, 4)}`,
    link(`${today.slice(0, 4)}-01-01`),
  ),
]

const creditFigures = (credit, link) => [
  {
    label: 'Total Credit Stock Cost',
    value: formatAmount(credit.cost),
    to: link && `${link}?group=credit`,
    hint: 'All stock received on credit',
  },
  {
    label: 'Total Credit Paid',
    paid: true,
    value: formatAmount(credit.paid),
    hint: 'Including payments made on receiving',
  },
  {
    label: 'Outstanding Credit Balance',
    value: formatAmount(credit.outstanding),
    to: link && `${link}?group=credit&unpaid=true`,
    hint: 'Still to be paid',
  },
  {
    label: "Today's Credit Payments",
    paid: true,
    value: formatAmount(credit.paid_today),
    hint: 'Paid today',
  },
  {
    label: 'Monthly Credit Payments',
    paid: true,
    value: formatAmount(credit.paid_this_month),
    hint: 'Paid this month',
  },
]

const Title = styled.h2`
  color: ${({ theme }) => theme.color.danger};
  margin: 0 0 8px;
  font-size: 16px;
`

/** Stock cost, sales and credit stock. The API leaves out what the user may not see. */
export function KpiStrip() {
  const { can } = useAuth()
  const { filters, setFilters } = useListFilters('date_from', 'date_to')
  const period = filters.date_from && filters.date_to ? filters : thisMonth()
  const kpis = useKpis(period)

  if (kpis.isPending) return <Skeleton active />
  if (kpis.isError) return <ErrorState error={kpis.error} onRetry={kpis.refetch} />

  const { stock_cost: cost, credit, sales, today, ...dates } = kpis.data
  const canSeeStock = can('inventory.view')
  // The report covers both sections, so it only matches for someone who sees both.
  const canSeeReport = can('reports.view') && sales?.sections.length === 2
  const figures = [
    ...(cost
      ? costFigures(cost, dates, {
          stockLink: canSeeStock
            ? `/inventory/movements?group=added&date_from=${dates.date_from}&date_to=${dates.date_to}`
            : undefined,
          reportLink: '/reports/stock-value',
        })
      : []),
    ...(sales
      ? salesFigures(sales, today, (from) =>
          canSeeReport ? `/reports/sales?date_from=${from}&date_to=${today}` : undefined,
        )
      : []),
  ]
  if (!figures.length) return null
  return (
    <>
      {cost && (
        <PeriodBar>
          <span>Total Stock Cost for</span>
          <DateRangeFilter required filters={period} onChange={setFilters} />
        </PeriodBar>
      )}
      <SummaryStrip figures={figures} columns={3} />
      {credit && (
        <section aria-labelledby="credit-title">
          <Title id="credit-title">Credit &amp; Loan</Title>
          <SummaryStrip
            figures={creditFigures(credit, canSeeStock ? '/inventory/movements' : null)}
            columns={5}
            loan
          />
        </section>
      )}
    </>
  )
}
