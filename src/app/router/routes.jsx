import { AppShell } from '../../components/layout/AppShell'
import { NotFound } from '../../components/feedback/NotFound'
import { PlannedModule } from '../../components/feedback/PlannedModule'
import { RouteError } from '../../components/feedback/RouteError'
import { plannedModules } from '../../constants/plannedModules'
import { LoginPage } from '../../features/auth/pages/LoginPage'
import { DashboardPage } from '../../features/dashboard/pages/DashboardPage'
import { DepartmentName } from '../../features/departments/components/DepartmentName'
import { DepartmentInventoryPage } from '../../features/departments/pages/DepartmentInventoryPage'
import { DepartmentsPage } from '../../features/departments/pages/DepartmentsPage'

/** `handle.group` and `handle.title` build the breadcrumbs. */
export const routes = [
  { path: '/login', element: <LoginPage />, errorElement: <RouteError /> },
  {
    path: '/',
    element: <AppShell />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <DashboardPage />, handle: { title: 'Dashboard' } },
      {
        path: 'inventory/departments/:code',
        element: <DepartmentInventoryPage />,
        handle: { group: 'Inventory', title: ({ code }) => <DepartmentName code={code} /> },
      },
      {
        path: 'admin/departments',
        element: <DepartmentsPage />,
        handle: { group: 'Administration', title: 'Departments' },
      },
      ...plannedModules.map((module) => ({
        path: module.path,
        element: <PlannedModule {...module} />,
        handle: { group: module.group, title: module.title },
      })),
      { path: '*', element: <NotFound />, handle: { title: 'Page not found' } },
    ],
  },
]
