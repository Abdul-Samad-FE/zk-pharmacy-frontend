import { Menu } from 'antd'
import {
  ArrowLeftRight,
  Boxes,
  Building2,
  History,
  Layers,
  LayoutDashboard,
  Package,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Users,
} from 'lucide-react'
import { Link, useLocation } from 'react-router'
import styled from 'styled-components'

import { useAuth } from '../../features/auth/AuthContext'
import { useActiveDepartments } from '../../features/departments/hooks/useDepartments'
import { Brand } from '../common/Brand'

const Nav = styled.nav`
  height: 100%;
  overflow-y: auto;
  background: ${({ theme }) => theme.color.navy};
  color: ${({ theme }) => theme.color.onNavy};
`

const BrandLink = styled(Link)`
  display: block;
  padding: 14px 16px 10px;
  color: inherit;
  text-decoration: none;

  &:hover {
    color: inherit;
  }
`

const Soon = styled.span`
  margin-left: 8px;
  color: ${({ theme }) => theme.color.onNavyMuted};
  font-size: 12px;
`

const item = (path, label, Icon, soon = false) => ({
  key: path,
  icon: <Icon size={16} aria-hidden />,
  label: (
    <Link to={path}>
      {label}
      {soon && <Soon>Coming soon</Soon>}
    </Link>
  ),
})

const group = (label, children) => ({ key: label, type: 'group', label, children })

export function Sidebar({ onNavigate }) {
  const { pathname } = useLocation()
  const { can } = useAuth()
  const departments = useActiveDepartments()
  const allowed = (permission, ...items) => (can(permission) ? items : [])

  const items = [
    ...allowed('dashboard.view', item('/', 'Dashboard', LayoutDashboard)),
    group('Inventory', [
      ...allowed('products.view', item('/inventory/products', 'Products', Package)),
      ...allowed(
        'departments.view',
        ...(departments.data?.items ?? []).map((department) =>
          item(`/inventory/departments/${department.code}`, department.name, Layers),
        ),
      ),
      ...allowed(
        'inventory.view',
        item('/inventory/stock', 'Stock Overview', Boxes),
        item('/inventory/movements', 'Stock Movements', ArrowLeftRight),
      ),
    ]),
    group('Operations', [
      item('/sales', 'Sales', ShoppingCart, true),
      item('/sales/history', 'Sales History', History, true),
    ]),
    group('Administration', [
      ...allowed('users.view', item('/admin/users', 'Users', Users)),
      ...allowed('roles.view', item('/admin/roles', 'Roles & Permissions', ShieldCheck)),
      ...allowed('departments.view', item('/admin/departments', 'Departments', Building2)),
      ...allowed('settings.view', item('/admin/settings', 'Settings', Settings)),
    ]),
  ].filter((entry) => entry.type !== 'group' || entry.children.length > 0)

  return (
    <Nav aria-label="Main">
      <BrandLink to="/" onClick={onNavigate}>
        <Brand />
      </BrandLink>
      <Menu
        theme="dark"
        mode="inline"
        items={items}
        selectedKeys={[pathname]}
        onClick={onNavigate}
      />
    </Nav>
  )
}
