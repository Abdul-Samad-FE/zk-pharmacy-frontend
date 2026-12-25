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

const costFigures = ({ total, remaining, unusable, units_without_cost: uncosted }, to) => [
  {
    label: 'Total Stock Cost',
    value: formatAmount(total),
    to,
    hint: uncosted
      ? `Everything on the shelf, except ${formatCount(uncosted)} units with no cost entered`
      : 'Everything on the shelf',
  },
  {
    label: 'Total Remaining Stock Cost',
    value: formatAmount(remaining),
    hint:
      unusable === '0.00'
        ? 'Only stock that can be sold. Nothing is expired or on hold'
        : `Only stock that can be sold. ${formatAmount(unusable)} is expired or on hold`,
  },
]

const SECTION_NAMES = { general: 'General sales', cesarean: 'Cesarean Section' }

const salesFigures = (sales, { date_from: from, date_to: to }, link) => [
  {
    label: 'Total Sales Count',
    value: formatCount(sales.total_count),
    hint: sales.total_count
      ? sales.sections.map((section) => SECTION_NAMES[section]).join(' and ')
      : 'No sales recorded yet',
  },
  { label: "Today's Sales", value: formatCount(sales.today_count), hint: 'Completed today' },
  {
    label: 'Monthly Sales',
    value: formatCount(sales.month_count),
    hint: 'Completed this month',
  },
  {
    label: 'Sales Amount',
    value: formatAmount(sales.amount),
    to: link,
    hint: `${from === to ? formatDate(from) : `${formatDate(from)} to ${formatDate(to)}`}${
      sales.refunds === '0.00' ? '' : `, after ${formatAmount(sales.refunds)} refunded`
    }`,
  },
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
    value: formatAmount(credit.paid_today),
    hint: 'Paid today',
  },
  {
    label: 'Monthly Credit Payments',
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

  const { stock_cost: cost, credit, sales, ...dates } = kpis.data
  const figures = [
    ...(cost ? costFigures(cost, '/reports/stock-value') : []),
    ...(sales
      ? salesFigures(
          sales,
          dates,
          // The report covers both sections, so it only matches for someone who sees both.
          can('reports.view') && sales.sections.length === 2
            ? `/reports/sales?date_from=${dates.date_from}&date_to=${dates.date_to}`
            : undefined,
        )
      : []),
  ]
  if (!figures.length) return null
  return (
    <>
      {sales && (
        <PeriodBar>
          <span>Sales Amount for</span>
          <DateRangeFilter required filters={period} onChange={setFilters} />
        </PeriodBar>
      )}
      <SummaryStrip figures={figures} columns={3} />
      {credit && (
        <section aria-labelledby="credit-title">
          <Title id="credit-title">Credit &amp; Loan</Title>
          <SummaryStrip
            figures={creditFigures(credit, can('inventory.view') ? '/inventory/movements' : null)}
            columns={5}
            loan
          />
        </section>
      )}
    </>
  )
}
