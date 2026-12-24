import { Input } from 'antd'
import styled from 'styled-components'

const Bar = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 12px;

  .search {
    width: 260px;
  }

  .ant-select {
    min-width: 150px;
  }
`

/** Search box plus any extra filters, placed above a table. */
export function FilterBar({ search, onSearch, placeholder, label, children }) {
  return (
    <Bar>
      <Input.Search
        key={search}
        className="search"
        allowClear
        aria-label={label}
        placeholder={placeholder}
        maxLength={100}
        defaultValue={search}
        onSearch={(value) => onSearch(value.trim())}
      />
      {children}
    </Bar>
  )
}
