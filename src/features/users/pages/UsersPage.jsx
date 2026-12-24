import { App, Button, Select, Space } from 'antd'
import { Plus } from 'lucide-react'
import { useState } from 'react'

import { DataTable } from '../../../components/common/DataTable'
import { FilterBar } from '../../../components/common/FilterBar'
import { PageHeader } from '../../../components/common/PageHeader'
import { Panel } from '../../../components/common/Panel'
import { StatusFilter } from '../../../components/common/StatusFilter'
import { StatusTag } from '../../../components/common/StatusTag'
import { useListFilters } from '../../../hooks/useListFilters'
import { formatDateTime } from '../../../utils/dateTime'
import { useAuth } from '../../auth/AuthContext'
import { ResetPasswordModal } from '../components/ResetPasswordModal'
import { UserFormModal } from '../components/UserFormModal'
import { useAssignableRoles, useUpdateUser, useUsers } from '../hooks/useUsers'

export function UsersPage() {
  const { can, user: me } = useAuth()
  const { message, modal } = App.useApp()
  const canManage = can('users.manage')
  const { filters, page, isFiltered, setFilter, setPage } = useListFilters(
    'search',
    'is_active',
    'role_id',
  )
  const users = useUsers({ ...filters, page, page_size: 20 })
  const roles = useAssignableRoles(canManage)
  const update = useUpdateUser()
  // { type: 'form' | 'password', user? }
  const [dialog, setDialog] = useState(null)
  const closeDialog = () => setDialog(null)

  const setActive = async (user, active) => {
    try {
      await update.mutateAsync({ id: user.id, is_active: active })
      message.success(`${user.full_name} ${active ? 'activated' : 'deactivated'}`)
    } catch (error) {
      message.error(error.message)
    }
  }

  const confirmDeactivate = (user) =>
    modal.confirm({
      title: `Deactivate ${user.full_name}?`,
      content: 'They will be signed out now and cannot sign in until reactivated.',
      okText: 'Deactivate',
      okButtonProps: { danger: true },
      onOk: () => setActive(user, false),
    })

  const renderActions = (_, user) => {
    if (!user.can_edit) return 'Needs higher access'
    return (
      <Space size={4}>
        <Button size="small" onClick={() => setDialog({ type: 'form', user })}>
          Edit
        </Button>
        {user.id !== me.id && (
          <>
            <Button size="small" onClick={() => setDialog({ type: 'password', user })}>
              Reset password
            </Button>
            {user.is_active ? (
              <Button size="small" danger onClick={() => confirmDeactivate(user)}>
                Deactivate
              </Button>
            ) : (
              <Button size="small" onClick={() => setActive(user, true)}>
                Activate
              </Button>
            )}
          </>
        )}
      </Space>
    )
  }

  const columns = [
    { title: 'Name', dataIndex: 'full_name' },
    { title: 'Username', dataIndex: 'username' },
    { title: 'Email', dataIndex: 'email', render: (email) => email ?? '–' },
    {
      title: 'Roles',
      dataIndex: 'roles',
      render: (items) => items.map((role) => role.name).join(', ') || 'No role',
    },
    { title: 'Status', dataIndex: 'is_active', render: (active) => <StatusTag active={active} /> },
    {
      title: 'Last sign-in',
      dataIndex: 'last_login_at',
      render: (value) => (value ? formatDateTime(value) : 'Never'),
    },
    ...(canManage ? [{ title: 'Actions', key: 'actions', render: renderActions }] : []),
  ]

  return (
    <>
      <PageHeader
        title="Users"
        description="Staff accounts. Accounts are deactivated, not deleted, to keep the history."
        extra={
          canManage && (
            <Button
              type="primary"
              icon={<Plus size={16} aria-hidden />}
              onClick={() => setDialog({ type: 'form' })}
            >
              New user
            </Button>
          )
        }
      />
      <Panel flush>
        <FilterBar
          label="Search users"
          placeholder="Name, username or email"
          search={filters.search}
          onSearch={(value) => setFilter('search', value)}
        >
          <StatusFilter
            value={filters.is_active}
            onChange={(value) => setFilter('is_active', value)}
          />
          {canManage && (
            <Select
              aria-label="Filter by role"
              value={filters.role_id}
              onChange={(value) => setFilter('role_id', value)}
              options={[
                { value: '', label: 'All roles' },
                ...(roles.data ?? []).map((role) => ({ value: String(role.id), label: role.name })),
              ]}
            />
          )}
        </FilterBar>
        <DataTable
          query={users}
          columns={columns}
          emptyText={isFiltered ? 'No users match these filters' : 'No users yet'}
          onPageChange={setPage}
        />
      </Panel>
      {dialog?.type === 'form' && (
        <UserFormModal
          user={dialog.user}
          isSelf={dialog.user?.id === me.id}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'password' && (
        <ResetPasswordModal user={dialog.user} onClose={closeDialog} />
      )}
    </>
  )
}
