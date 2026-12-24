import { Space, Tag } from 'antd'

import { formatDate } from '../../../utils/dateTime'
import { EXPIRY_STATUSES } from '../productOptions'

/** Expiry date with its status in words as well as colour. */
export function ExpiryTag({ product }) {
  const { label, ...tag } = EXPIRY_STATUSES[product.expiry_status]
  return (
    <Space size={8}>
      {product.expiry_date && formatDate(product.expiry_date)}
      <Tag {...tag}>{label}</Tag>
    </Space>
  )
}
