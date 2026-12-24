import { Button } from 'antd'
import { useState } from 'react'

import { DataTable } from '../../../components/common/DataTable'
import { PageHeader } from '../../../components/common/PageHeader'
import { Panel } from '../../../components/common/Panel'
import { useAuth } from '../../auth/AuthContext'
import { RoleDrawer } from '../components/RoleDrawer'
import { useRoles } from '../hooks/useRoles'

export function RolesPage() {
  const { can } = useAuth()
  const roles = useRoles()
  const [openRole, setOpenRole] = useState(null)

  const columns = [
    { title: 'User type', dataIndex: 'name' },
    { title: 'Description', dataIndex: 'description', render: (text) => text ?? '–' },
    { title: 'Users', dataIndex: 'user_count', align: 'right' },
    { title: 'Permissions', dataIndex: 'permissions', align: 'right', render: (p) => p.length },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, role) => (
        <Button size="small" onClick={() => setOpenRole(role)}>
          {can('roles.manage') && role.can_edit ? 'Edit' : 'View'}
        </Button>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Roles & Permissions"
        description="What each type of user can do. Changes apply immediately."
      />
      <Panel flush>
        <DataTable query={roles} columns={columns} emptyText="No roles. Run the seed command." />
      </Panel>
      {openRole && <RoleDrawer role={openRole} onClose={() => setOpenRole(null)} />}
    </>
  )
}
