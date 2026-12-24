import { Button, InputNumber } from 'antd'
import { Trash2 } from 'lucide-react'
import styled from 'styled-components'

import { formatAmount, fromPaisa } from '../../../utils/money'
import { subtotalOf } from '../saleMath'

const List = styled.ul`
  margin: 0 0 16px;
  padding: 0;
  list-style: none;

  li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 84px 110px 32px;
    gap: 8px;
    align-items: center;
    padding: 8px 0;
    border-bottom: 1px solid ${({ theme }) => theme.color.border};
  }

  .amount {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }

  small {
    display: block;
    color: ${({ theme }) => theme.color.textSecondary};
  }
`

const Empty = styled.p`
  margin: 8px 0 16px;
  color: ${({ theme }) => theme.color.textSecondary};
`

export function CartLines({ lines, onChange, onRemove }) {
  if (!lines.length) return <Empty>Nothing added yet.</Empty>
  return (
    <List aria-label="Items in this sale">
      {lines.map((line) => {
        const { product, quantity } = line
        const tooMany = quantity > product.usable_quantity
        return (
          <li key={product.id}>
            <span>
              {product.name}
              <small>
                {tooMany
                  ? `Only ${product.usable_quantity} in stock`
                  : `${formatAmount(product.selling_price)} each`}
              </small>
            </span>
            <InputNumber
              aria-label={`Quantity of ${product.name}`}
              min={1}
              max={1_000_000}
              precision={0}
              status={!quantity || tooMany ? 'error' : undefined}
              value={quantity}
              onChange={(value) => onChange(product.id, value)}
            />
            <span className="amount">{formatAmount(fromPaisa(subtotalOf([line])))}</span>
            <Button
              type="text"
              size="small"
              icon={<Trash2 size={16} aria-hidden />}
              aria-label={`Remove ${product.name}`}
              onClick={() => onRemove(product.id)}
            />
          </li>
        )
      })}
    </List>
  )
}
