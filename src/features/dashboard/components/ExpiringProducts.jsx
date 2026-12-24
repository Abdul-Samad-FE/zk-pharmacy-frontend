import styled from 'styled-components'

import { EmptyState } from '../../../components/feedback/EmptyState'
import { ExpiryTag } from '../../products/components/ExpiryTag'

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
`

export function ExpiringProducts({ products }) {
  if (products.length === 0) {
    return <EmptyState title="Nothing is close to expiry" />
  }
  return (
    <List>
      {products.map((product) => (
        <li key={product.id}>
          <span>{product.name}</span>
          <ExpiryTag product={product} />
        </li>
      ))}
    </List>
  )
}
