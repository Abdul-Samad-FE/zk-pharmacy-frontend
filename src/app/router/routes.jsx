import { AppShell } from '../../components/layout/AppShell'
import { NotFound } from '../../components/feedback/NotFound'
import { RouteError } from '../../components/feedback/RouteError'
import { RequireAuth } from '../../features/auth/components/RequireAuth'
import { ChangePasswordPage } from '../../features/auth/pages/ChangePasswordPage'
import { LoginPage } from '../../features/auth/pages/LoginPage'
import { DashboardPage } from '../../features/dashboard/pages/DashboardPage'
import { MovementsPage } from '../../features/inventory/pages/MovementsPage'
import { StockPage } from '../../features/inventory/pages/StockPage'
import { ProductsPage } from '../../features/products/pages/ProductsPage'
import { RecycleBinPage } from '../../features/recycleBin/pages/RecycleBinPage'
import { ActivityPage } from '../../features/reports/pages/ActivityPage'
import { ReportsPage } from '../../features/reports/pages/ReportsPage'
import { RolesPage } from '../../features/roles/pages/RolesPage'
import { NewSalePage } from '../../features/sales/pages/NewSalePage'
import { SalesHistoryPage } from '../../features/sales/pages/SalesHistoryPage'
import { SECTIONS } from '../../features/sales/sections'
import { SettingsPage } from '../../features/settings/pages/SettingsPage'
import { UsersPage } from '../../features/users/pages/UsersPage'
import { VendorsPage } from '../../features/vendors/pages/VendorsPage'

const page = (path, title, permission, element, group) => ({
  path,
  element,
  handle: { title, permission, group },
})

// The keys keep a cart from moving to the other section.
const sectionPages = (section, group) => {
  const { path, permission, newTitle, historyTitle } = SECTIONS[section]
  return [
    page(
      path.slice(1),
      newTitle,
      `${permission}.create`,
      <NewSalePage key={section} section={section} />,
      group,
    ),
    page(
      `${path.slice(1)}/history`,
      historyTitle,
      `${permission}.view`,
      <SalesHistoryPage key={section} section={section} />,
      group,
    ),
  ]
}

/**
 * `handle.group` and `handle.title` build the breadcrumbs. AppShell shows a page only to
 * users who hold `handle.permission`; the API enforces the same rule on the data.
 */
export const routes = [
  { path: '/login', element: <LoginPage />, errorElement: <RouteError /> },
  {
    element: <RequireAuth />,
    errorElement: <RouteError />,
    children: [
      { path: '/account/password', element: <ChangePasswordPage /> },
      {
        path: '/',
        element: <AppShell />,
        children: [
          {
            index: true,
            element: <DashboardPage />,
            handle: { title: 'Dashboard', permission: 'dashboard.view' },
          },
          page('inventory/products', 'Products', 'products.view', <ProductsPage />, 'Inventory'),
          page('inventory/stock', 'Stock Overview', 'inventory.view', <StockPage />, 'Inventory'),
          page(
            'inventory/movements',
            'Stock Movements',
            'inventory.view',
            <MovementsPage />,
            'Inventory',
          ),
          page('inventory/vendors', 'Vendors', 'inventory.manage', <VendorsPage />, 'Inventory'),
          page('reports/:report?', 'Reports', 'reports.view', <ReportsPage />, 'Inventory'),
          ...sectionPages('general', 'Sales'),
          ...sectionPages('cesarean', 'Cesarean Section'),
          page('admin/users', 'Users', 'users.view', <UsersPage />, 'Administration'),
          page('admin/roles', 'Roles & Permissions', 'roles.view', <RolesPage />, 'Administration'),
          page(
            'admin/activity',
            'Activity History',
            'activity.view',
            <ActivityPage />,
            'Administration',
          ),
          page(
            'admin/recycle-bin',
            'Restore / Recycle Bin',
            'recycle_bin.manage',
            <RecycleBinPage />,
            'Administration',
          ),
          page('admin/settings', 'Settings', 'settings.view', <SettingsPage />, 'Administration'),
          { path: '*', element: <NotFound />, handle: { title: 'Page not found' } },
        ],
      },
    ],
  },
]
