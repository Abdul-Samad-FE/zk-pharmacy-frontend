import { Space, Tag } from 'antd'
import styled from 'styled-components'

import { STOCK_LEVELS } from '../productOptions'

const Unusable = styled.span`
  color: ${({ theme }) => theme.color.textSecondary};
  font-size: 13px;
`

/** Units that may be issued. Expired and held units are listed apart. */
export function StockLevel({ product }) {
  const unusable = product.stock_quantity - product.usable_quantity
  const { label, color } = STOCK_LEVELS[product.stock_level]
  return (
    <Space size={8}>
      {product.usable_quantity.toLocaleString('en')}
      {color && <Tag color={color}>{label}</Tag>}
      {unusable > 0 && <Unusable>+ {unusable.toLocaleString('en')} not usable</Unusable>}
    </Space>
  )
}
