import styled from 'styled-components'

import { EmptyState } from '../../../components/feedback/EmptyState'

const List = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 2px 16px;
    padding: 9px 16px;
  }

  li + li {
    border-top: 1px solid ${({ theme }) => theme.color.border};
  }

  small {
    color: ${({ theme }) => theme.color.textSecondary};
    font-size: 13px;
  }
`

/** Short dashboard list with one name and one value on each line. */
export function RowList({ items, emptyText, renderName, renderValue }) {
  if (items.length === 0) return <EmptyState title={emptyText} />
  return (
    <List>
      {items.map((item) => (
        <li key={item.id}>
          <span>{renderName(item)}</span>
          <span>{renderValue(item)}</span>
        </li>
      ))}
    </List>
  )
}
