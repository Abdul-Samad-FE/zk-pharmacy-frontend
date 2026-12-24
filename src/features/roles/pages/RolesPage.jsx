import { App, Button, Space } from 'antd'
import { Plus } from 'lucide-react'
import { useState } from 'react'

import { DataTable } from '../../../components/common/DataTable'
import { FilterBar } from '../../../components/common/FilterBar'
import { PageHeader } from '../../../components/common/PageHeader'
import { Panel } from '../../../components/common/Panel'
import { useListFilters } from '../../../hooks/useListFilters'
import { useAuth } from '../../auth/AuthContext'
import { RoleDrawer } from '../components/RoleDrawer'
import { useDeleteRole, useRoles } from '../hooks/useRoles'

export function RolesPage() {
  const { can } = useAuth()
  const { message, modal } = App.useApp()
  const canManage = can('roles.manage')
  const { filters, page, isFiltered, setFilter, setPage } = useListFilters('search')
  const roles = useRoles({ ...filters, page, page_size: 20 })
  const remove = useDeleteRole()
  // { role? } while the drawer is open
  const [drawer, setDrawer] = useState(null)

  const confirmDelete = (role) =>
    modal.confirm({
      title: `Delete the role ${role.name}?`,
      content: 'This cannot be undone.',
      okText: 'Delete role',
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await remove.mutateAsync(role.id)
          message.success('Role deleted')
        } catch (error) {
          message.error(error.message)
        }
      },
    })

  const columns = [
    { title: 'Role', dataIndex: 'name' },
    { title: 'Description', dataIndex: 'description', render: (text) => text ?? '–' },
    { title: 'Users', dataIndex: 'user_count', align: 'right' },
    { title: 'Permissions', dataIndex: 'permissions', align: 'right', render: (p) => p.length },
    { title: 'Type', dataIndex: 'is_system', render: (v) => (v ? 'Built-in' : 'Custom') },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, role) => (
        <Space size={4}>
          <Button size="small" onClick={() => setDrawer({ role })}>
            {canManage && role.can_edit ? 'Edit' : 'View'}
          </Button>
          {canManage && role.can_edit && !role.is_system && (
            <Button size="small" danger onClick={() => confirmDelete(role)}>
              Delete
            </Button>
          )}
        </Space>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Roles & Permissions"
        description="Changes apply immediately to everyone who has the role."
        extra={
          canManage && (
            <Button
              type="primary"
              icon={<Plus size={16} aria-hidden />}
              onClick={() => setDrawer({})}
            >
              New role
            </Button>
          )
        }
      />
      <Panel flush>
        <FilterBar
          label="Search roles"
          placeholder="Search by name"
          search={filters.search}
          onSearch={(value) => setFilter('search', value)}
        />
        <DataTable
          query={roles}
          columns={columns}
          emptyText={isFiltered ? 'No roles match this search' : 'No roles yet'}
          onPageChange={setPage}
        />
      </Panel>
      {drawer && <RoleDrawer role={drawer.role} onClose={() => setDrawer(null)} />}
    </>
  )
}
