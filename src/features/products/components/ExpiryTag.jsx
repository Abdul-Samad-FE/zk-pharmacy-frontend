import { Space, Tag } from 'antd'

import { formatDate } from '../../../utils/dateTime'
import { EXPIRY_STATUSES } from '../productOptions'

/** Expiry date with its status in words as well as colour. `item` is a product or batch. */
export function ExpiryTag({ item }) {
  if (!item.expiry_status) return '–'
  const { label, ...tag } = EXPIRY_STATUSES[item.expiry_status]
  return (
    <Space size={8}>
      {item.expiry_date && formatDate(item.expiry_date)}
      <Tag {...tag}>{label}</Tag>
    </Space>
  )
}
