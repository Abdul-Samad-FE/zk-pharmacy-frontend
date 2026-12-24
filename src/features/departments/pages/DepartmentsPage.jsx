import { Input, Select } from 'antd'
import { useSearchParams } from 'react-router'
import styled from 'styled-components'

import { DataTable } from '../../../components/common/DataTable'
import { PageHeader } from '../../../components/common/PageHeader'
import { Panel } from '../../../components/common/Panel'
import { StatusTag } from '../../../components/common/StatusTag'
import { formatDateTime } from '../../../utils/dateTime'
import { useDepartments } from '../hooks/useDepartments'

const Filters = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 12px;

  .search {
    width: 260px;
  }

  .status {
    width: 150px;
  }
`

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
  // Filters live in the URL so a filtered view survives a reload and can be shared.
  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.get('search') ?? ''
  const status = searchParams.get('is_active') ?? ''
  const page = Math.max(1, Number.parseInt(searchParams.get('page'), 10) || 1)

  const update = (changes) => {
    const next = Object.entries({ search, is_active: status, ...changes })
    setSearchParams(Object.fromEntries(next.filter(([, value]) => value)))
  }

  const departments = useDepartments({ search, is_active: status, page, page_size: 20 })

  return (
    <>
      <PageHeader
        title="Departments"
        description="Read-only for now. Editing is added with product management."
      />
      <Panel flush>
        <Filters>
          <Input.Search
            key={search}
            className="search"
            allowClear
            aria-label="Search departments"
            placeholder="Search by name or code"
            maxLength={100}
            defaultValue={search}
            onSearch={(value) => update({ search: value.trim() })}
          />
          <Select
            className="status"
            aria-label="Filter by status"
            value={status}
            onChange={(value) => update({ is_active: value })}
            options={[
              { value: '', label: 'All statuses' },
              { value: 'true', label: 'Active' },
              { value: 'false', label: 'Inactive' },
            ]}
          />
        </Filters>
        <DataTable
          query={departments}
          columns={columns}
          emptyText={search || status ? 'No departments match these filters' : 'No departments yet'}
          onPageChange={(value) => update({ page: String(value) })}
        />
      </Panel>
    </>
  )
}
