import { Menu } from 'antd'
import {
  ArrowLeftRight,
  Boxes,
  ChartNoAxesColumn,
  ClipboardList,
  FilePlus,
  Files,
  History,
  LayoutDashboard,
  Package,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  Truck,
  Users,
} from 'lucide-react'
import { Link, useLocation } from 'react-router'
import styled from 'styled-components'

import { useAuth } from '../../features/auth/AuthContext'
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

const item = (path, label, Icon) => ({
  key: path,
  icon: <Icon size={16} aria-hidden />,
  label: <Link to={path}>{label}</Link>,
})

const group = (label, children) => ({ key: label, type: 'group', label, children })

export function Sidebar({ onNavigate }) {
  const { pathname } = useLocation()
  const { can } = useAuth()
  const allowed = (permission, ...items) => (can(permission) ? items : [])

  const items = [
    ...allowed('dashboard.view', item('/', 'Dashboard', LayoutDashboard)),
    group('Inventory', [
      ...allowed('products.view', item('/inventory/products', 'Products', Package)),
      ...allowed(
        'inventory.view',
        item('/inventory/stock', 'Stock Overview', Boxes),
        item('/inventory/movements', 'Stock Movements', ArrowLeftRight),
      ),
      ...allowed('inventory.manage', item('/inventory/vendors', 'Vendors', Truck)),
      ...allowed('reports.view', item('/reports', 'Reports', ChartNoAxesColumn)),
    ]),
    group('Sales', [
      ...allowed('sales.create', item('/sales', 'New Sale', ShoppingCart)),
      ...allowed('sales.view', item('/sales/history', 'Sales History', History)),
    ]),
    group('Cesarean Section', [
      ...allowed('cesarean.create', item('/cesarean', 'New Bill', FilePlus)),
      ...allowed('cesarean.view', item('/cesarean/history', 'Bill History', Files)),
    ]),
    group('Administration', [
      ...allowed('users.view', item('/admin/users', 'Users', Users)),
      ...allowed('roles.view', item('/admin/roles', 'Roles & Permissions', ShieldCheck)),
      ...allowed('activity.view', item('/admin/activity', 'Activity History', ClipboardList)),
      ...allowed(
        'recycle_bin.manage',
        item('/admin/recycle-bin', 'Restore / Recycle Bin', Trash2),
      ),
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
        selectedKeys={[pathname.startsWith('/reports') ? '/reports' : pathname]}
        onClick={onNavigate}
      />
    </Nav>
  )
}
