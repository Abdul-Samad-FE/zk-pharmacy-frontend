import { Tag } from 'antd'

export function StatusTag({ active }) {
  return <Tag color={active ? 'success' : 'default'}>{active ? 'Active' : 'Inactive'}</Tag>
}
