import { Table } from 'antd'

import { EmptyState } from '../feedback/EmptyState'
import { ErrorState } from '../feedback/ErrorState'

/** Table for a paginated API query, including its loading, empty and error states. */
export function DataTable({ query, columns, emptyText, onPageChange, rowKey = 'id', expandable }) {
  if (query.isError) {
    return <ErrorState error={query.error} onRetry={query.refetch} />
  }
  const { items = [], total = 0, page = 1, page_size: pageSize = 20 } = query.data ?? {}
  return (
    <Table
      size="small"
      rowKey={rowKey}
      columns={columns}
      expandable={expandable}
      dataSource={items}
      loading={query.isPending || query.isPlaceholderData}
      scroll={{ x: 'max-content' }}
      locale={{ emptyText: query.isPending ? ' ' : <EmptyState title={emptyText} /> }}
      pagination={{
        current: page,
        pageSize,
        total,
        hideOnSinglePage: true,
        showSizeChanger: false,
        onChange: onPageChange,
      }}
    />
  )
}
