import { App, Button, Dropdown } from 'antd'
import { CircleUserRound, Menu as MenuIcon } from 'lucide-react'
import { useNavigate } from 'react-router'
import styled from 'styled-components'

import { useAuth } from '../../features/auth/AuthContext'
import { Alerts } from './Alerts'
import { Breadcrumbs } from './Breadcrumbs'

const Bar = styled.header`
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 52px;
  padding: 0 12px;
  background: ${({ theme }) => theme.color.surface};
  border-bottom: 1px solid ${({ theme }) => theme.color.border};

  ${({ theme }) => theme.desktop} {
    padding: 0 20px;
  }
`

const Crumbs = styled.div`
  flex: 1;
  min-width: 0;
`

const MenuButton = styled(Button)`
  ${({ theme }) => theme.desktop} {
    display: none;
  }
`

export function TopBar({ onOpenMenu }) {
  const navigate = useNavigate()
  const { user, can, signOut } = useAuth()
  const { message } = App.useApp()

  const handleSignOut = async () => {
    try {
      await signOut()
    } catch {
      message.error('You are still signed in: the server could not be reached. Try again.')
    }
  }

  return (
    <Bar>
      <MenuButton
        type="text"
        aria-label="Open navigation"
        icon={<MenuIcon size={18} />}
        onClick={onOpenMenu}
      />
      <Crumbs>
        <Breadcrumbs />
      </Crumbs>
      {can('dashboard.view') && can('inventory.view') && <Alerts />}
      <Dropdown
        trigger={['click']}
        placement="bottomRight"
        menu={{
          items: [
            {
              key: 'user',
              type: 'group',
              label: `${user.full_name} (${user.role})`,
            },
            { type: 'divider' },
            {
              key: 'password',
              label: 'Change password',
              onClick: () => navigate('/account/password'),
            },
            { key: 'sign-out', label: 'Sign out', onClick: handleSignOut },
          ],
        }}
      >
        <Button type="text" aria-label="User menu" icon={<CircleUserRound size={18} />} />
      </Dropdown>
    </Bar>
  )
}
