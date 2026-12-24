import { Select } from 'antd'
import styled from 'styled-components'

import { DataTable } from '../../../components/common/DataTable'
import { DateRangeFilter } from '../../../components/common/DateRangeFilter'
import { FilterBar } from '../../../components/common/FilterBar'
import { Panel } from '../../../components/common/Panel'
import { useListFilters } from '../../../hooks/useListFilters'
import { PRODUCT_TYPES, toOptions } from '../../products/productOptions'
import { useReport } from '../hooks/useReport'
import { ExportButton } from './ExportButton'

const Intro = styled.p`
  margin: 0;
  padding: 12px 12px 0;
  color: ${({ theme }) => theme.color.textSecondary};
`

const NO_DEFAULTS = {}

/**
 * One report: filters, totals, table and export.
 * `byProduct` offers search and product type. `statusOptions` adds an expiry filter; `defaultPeriod` adds a date range that is always set.
 */
export function ReportView({
  path,
  description,
  columns,
  emptyText,
  statusOptions,
  rowKey,
  byProduct = true,
  defaultPeriod = NO_DEFAULTS,
  renderTotals,
}) {
  const { filters, page, setFilter, setFilters, setPage } = useListFilters(
    ...(byProduct ? ['search', 'product_type'] : []),
    ...(statusOptions ? ['expiry_status'] : []),
    ...Object.keys(defaultPeriod),
  )
  const chosen = Object.fromEntries(Object.entries(filters).filter(([, value]) => value))
  const params = { ...defaultPeriod, ...chosen }
  const report = useReport(path, { ...params, page, page_size: 20 })

  return (
    <Panel flush>
      <Intro>{description}</Intro>
      <FilterBar
        label="Search report"
        placeholder="Product name or code"
        search={filters.search}
        onSearch={byProduct ? (value) => setFilter('search', value) : undefined}
      >
        {byProduct && (
          <Select
            aria-label="Filter by type"
            value={filters.product_type}
            onChange={(value) => setFilter('product_type', value)}
            options={toOptions(PRODUCT_TYPES, 'All types')}
          />
        )}
        {statusOptions && (
          <Select
            aria-label="Filter by expiry"
            value={filters.expiry_status}
            onChange={(value) => setFilter('expiry_status', value)}
            options={statusOptions}
          />
        )}
        {'date_from' in defaultPeriod && (
          <DateRangeFilter required filters={params} onChange={setFilters} />
        )}
        <ExportButton path={path} params={params} />
      </FilterBar>
      {report.data && renderTotals?.(report.data)}
      <DataTable
        query={report}
        rowKey={rowKey}
        columns={columns}
        emptyText={emptyText}
        onPageChange={setPage}
      />
    </Panel>
  )
}
