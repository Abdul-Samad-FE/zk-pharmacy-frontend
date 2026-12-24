import { Select } from 'antd'

import { DataTable } from '../../../components/common/DataTable'
import { DateRangeFilter } from '../../../components/common/DateRangeFilter'
import { FilterBar } from '../../../components/common/FilterBar'
import { PageHeader } from '../../../components/common/PageHeader'
import { Panel } from '../../../components/common/Panel'
import { useListFilters } from '../../../hooks/useListFilters'
import { formatDateTime } from '../../../utils/dateTime'
import { useAuth } from '../../auth/AuthContext'
import { toOptions } from '../../products/productOptions'
import { useUsers } from '../../users/hooks/useUsers'
import { actionText, changesOf } from '../activityText'
import { ActivityChanges } from '../components/ActivityChanges'
import { ExportButton } from '../components/ExportButton'
import { useReport } from '../hooks/useReport'

const PATH = '/activity'

const AREAS = {
  sales: 'Sales',
  stock: 'Stock',
  products: 'Products',
  users: 'Users and permissions',
  settings: 'Settings',
  sign_in: 'Sign-in',
}

const columns = [
  { title: 'Date', dataIndex: 'occurred_at', render: formatDateTime },
  { title: 'User', dataIndex: 'user_name', render: (name) => name ?? 'System' },
  { title: 'Action', dataIndex: 'action', render: actionText },
  { title: 'Subject', dataIndex: 'subject', render: (subject) => subject ?? '–' },
]

function UserFilter({ value, onChange }) {
  const users = useUsers({ page: 1, page_size: 100 })
  const options = (users.data?.items ?? []).map((user) => ({
    value: String(user.id),
    label: user.full_name,
  }))
  return (
    <Select
      aria-label="Filter by user"
      value={value}
      onChange={onChange}
      options={[{ value: '', label: 'All users' }, ...options]}
    />
  )
}

export function ActivityPage() {
  const { can } = useAuth()
  const { filters, page, isFiltered, setFilter, setFilters, setPage } = useListFilters(
    'area',
    'user_id',
    'date_from',
    'date_to',
  )
  const activity = useReport(PATH, { ...filters, page, page_size: 20 })

  return (
    <>
      <PageHeader
        title="Activity History"
        description="Who did what, newest first. Entries cannot be edited or deleted."
      />
      <Panel flush>
        <FilterBar>
          <Select
            aria-label="Filter by area"
            value={filters.area}
            onChange={(value) => setFilter('area', value)}
            options={toOptions(AREAS, 'All activity')}
          />
          {can('users.view') && (
            <UserFilter
              value={filters.user_id}
              onChange={(value) => setFilter('user_id', value)}
            />
          )}
          <DateRangeFilter filters={filters} onChange={setFilters} />
          <ExportButton path={PATH} params={filters} />
        </FilterBar>
        <DataTable
          query={activity}
          columns={columns}
          emptyText={isFiltered ? 'No activity matches these filters' : 'No activity yet'}
          onPageChange={setPage}
          expandable={{
            expandedRowRender: (entry) => <ActivityChanges entry={entry} />,
            rowExpandable: (entry) => changesOf(entry).length > 0,
          }}
        />
      </Panel>
    </>
  )
}
