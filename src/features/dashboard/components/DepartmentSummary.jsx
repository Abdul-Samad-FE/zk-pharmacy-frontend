import { Skeleton } from 'antd'
import { Link } from 'react-router'
import styled from 'styled-components'

import { EmptyState } from '../../../components/feedback/EmptyState'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { useActiveDepartments } from '../../departments/hooks/useDepartments'

const List = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 2px 16px;
    padding: 10px 16px;
  }

  li + li {
    border-top: 1px solid ${({ theme }) => theme.color.border};
  }

  span {
    color: ${({ theme }) => theme.color.textSecondary};
  }
`

const Padded = styled.div`
  padding: 16px;
`

export function DepartmentSummary() {
  const { data, isPending, isError, error, refetch } = useActiveDepartments()
  if (isPending) {
    return (
      <Padded>
        <Skeleton active title={false} />
      </Padded>
    )
  }
  if (isError) return <ErrorState error={error} onRetry={refetch} />
  if (data.items.length === 0) {
    return <EmptyState title="No active departments" hint="Run the seed command to add them." />
  }
  return (
    <List>
      {data.items.map((department) => (
        <li key={department.id}>
          <Link to={`/inventory/departments/${department.code}`}>{department.name}</Link>
          <span>{department.description}</span>
        </li>
      ))}
    </List>
  )
}
