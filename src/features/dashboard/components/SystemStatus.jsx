import { Tag } from 'antd'

import { useReadiness } from '../../system/hooks/useReadiness'

export function SystemStatus() {
  const { isPending, isError, error } = useReadiness()
  if (isPending) return <Tag>Checking connection</Tag>
  if (!isError) return <Tag color="success">System connected</Tag>
  return (
    <Tag color="error">
      {error.code === 'database_unavailable' ? 'Database unavailable' : 'Server unavailable'}
    </Tag>
  )
}
