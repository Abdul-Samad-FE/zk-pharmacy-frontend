import { AppShell } from '../../components/layout/AppShell'
import { NotFound } from '../../components/feedback/NotFound'
import { PlannedModule } from '../../components/feedback/PlannedModule'
import { RouteError } from '../../components/feedback/RouteError'
import { plannedModules } from '../../constants/plannedModules'
import { RequireAuth } from '../../features/auth/components/RequireAuth'
import { ChangePasswordPage } from '../../features/auth/pages/ChangePasswordPage'
import { LoginPage } from '../../features/auth/pages/LoginPage'
import { DashboardPage } from '../../features/dashboard/pages/DashboardPage'
import { DepartmentName } from '../../features/departments/components/DepartmentName'
import { DepartmentInventoryPage } from '../../features/departments/pages/DepartmentInventoryPage'
import { DepartmentsPage } from '../../features/departments/pages/DepartmentsPage'
import { RolesPage } from '../../features/roles/pages/RolesPage'
import { SettingsPage } from '../../features/settings/pages/SettingsPage'
import { UsersPage } from '../../features/users/pages/UsersPage'

const page = (path, title, permission, element, group) => ({
  path,
  element,
  handle: { title, permission, group },
})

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
          page(
            'inventory/departments/:code',
            ({ code }) => <DepartmentName code={code} />,
            'departments.view',
            <DepartmentInventoryPage />,
            'Inventory',
          ),
          ...plannedModules.map((module) =>
            page(
              module.path,
              module.title,
              module.permission,
              <PlannedModule {...module} />,
              module.group,
            ),
          ),
          page('admin/users', 'Users', 'users.view', <UsersPage />, 'Administration'),
          page('admin/roles', 'Roles & Permissions', 'roles.view', <RolesPage />, 'Administration'),
          page(
            'admin/departments',
            'Departments',
            'departments.view',
            <DepartmentsPage />,
            'Administration',
          ),
          page('admin/settings', 'Settings', 'settings.view', <SettingsPage />, 'Administration'),
          { path: '*', element: <NotFound />, handle: { title: 'Page not found' } },
        ],
      },
    ],
  },
]
