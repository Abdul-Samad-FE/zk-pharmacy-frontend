import { Input } from 'antd'
import styled from 'styled-components'

const Bar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 12px;

  .search {
    width: 260px;
  }

  .ant-select {
    min-width: 150px;
  }

  .ant-checkbox-wrapper {
    align-items: center;
    margin: 0 8px;
  }
`

/** Search box, if `onSearch` is given, plus any other filters. Placed above a table. */
export function FilterBar({ search, onSearch, placeholder, label, children }) {
  return (
    <Bar>
      {onSearch && (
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
      )}
      {children}
    </Bar>
  )
}
