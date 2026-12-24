import { DataTable } from '../../../components/common/DataTable'
import { FilterBar } from '../../../components/common/FilterBar'
import { PageHeader } from '../../../components/common/PageHeader'
import { Panel } from '../../../components/common/Panel'
import { StatusFilter } from '../../../components/common/StatusFilter'
import { StatusTag } from '../../../components/common/StatusTag'
import { useListFilters } from '../../../hooks/useListFilters'
import { formatDateTime } from '../../../utils/dateTime'
import { useDepartments } from '../hooks/useDepartments'

const yesNo = (value) => (value ? 'Yes' : 'No')

const columns = [
  { title: 'Code', dataIndex: 'code' },
  { title: 'Name', dataIndex: 'name' },
  { title: 'Description', dataIndex: 'description' },
  { title: 'Batch tracking default', dataIndex: 'tracks_batches', render: yesNo },
  { title: 'Expiry tracking default', dataIndex: 'tracks_expiry', render: yesNo },
  { title: 'Status', dataIndex: 'is_active', render: (active) => <StatusTag active={active} /> },
  { title: 'Last updated', dataIndex: 'updated_at', render: formatDateTime },
]

export function DepartmentsPage() {
  const { filters, page, isFiltered, setFilter, setPage } = useListFilters('search', 'is_active')
  const departments = useDepartments({ ...filters, page, page_size: 20 })

  return (
    <>
      <PageHeader
        title="Departments"
        description="Read-only for now. Editing is added with product management."
      />
      <Panel flush>
        <FilterBar
          label="Search departments"
          placeholder="Search by name or code"
          search={filters.search}
          onSearch={(value) => setFilter('search', value)}
        >
          <StatusFilter
            value={filters.is_active}
            onChange={(value) => setFilter('is_active', value)}
          />
        </FilterBar>
        <DataTable
          query={departments}
          columns={columns}
          emptyText={isFiltered ? 'No departments match these filters' : 'No departments yet'}
          onPageChange={setPage}
        />
      </Panel>
    </>
  )
}
