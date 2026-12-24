import { Button, Dropdown, Popover } from 'antd'
import { Bell, CircleUserRound, Menu as MenuIcon } from 'lucide-react'
import { useNavigate } from 'react-router'
import styled from 'styled-components'

import { EmptyState } from '../feedback/EmptyState'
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
      <Popover
        trigger="click"
        placement="bottomRight"
        title="Notifications"
        content={
          <EmptyState
            title="No notifications"
            hint="Low-stock and expiry alerts will appear here once inventory is added."
          />
        }
      >
        <Button type="text" aria-label="Notifications" icon={<Bell size={18} />} />
      </Popover>
      <Dropdown
        trigger={['click']}
        placement="bottomRight"
        menu={{
          items: [
            { key: 'status', label: 'Not signed in', disabled: true },
            { type: 'divider' },
            { key: 'login', label: 'Go to sign-in page', onClick: () => navigate('/login') },
          ],
        }}
      >
        <Button type="text" aria-label="User menu" icon={<CircleUserRound size={18} />} />
      </Dropdown>
    </Bar>
  )
}
