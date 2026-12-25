import { Tag } from 'antd'

import { PURCHASE_TYPES } from '../purchases'

const COLORS = { counter: 'success', credit: 'warning' }

export function PurchaseTag({ type }) {
  return <Tag color={COLORS[type]}>{PURCHASE_TYPES[type].label}</Tag>
}
