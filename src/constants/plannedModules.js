/** Screens that exist in the navigation but are not built yet. */
export const plannedModules = [
  {
    path: 'inventory/products',
    group: 'Inventory',
    title: 'Products',
    phase: 'Phase 3',
    features: [
      'Create, edit, activate and deactivate products',
      'SKU and barcode lookup',
      'Filter by department, category and status',
    ],
  },
  {
    path: 'inventory/stock',
    group: 'Inventory',
    title: 'Stock Overview',
    phase: 'Phase 4',
    features: [
      'Balances by product, batch and location',
      'Low-stock and expiry indicators',
      'Opening stock and adjustments',
    ],
  },
  {
    path: 'inventory/movements',
    group: 'Inventory',
    title: 'Stock Movements',
    phase: 'Phase 4',
    features: [
      'Complete, unalterable movement history',
      'Filter by date range, department, product and batch',
    ],
  },
  { path: 'sales', group: 'Operations', title: 'Sales', comingSoon: true },
  { path: 'sales/history', group: 'Operations', title: 'Sales History', comingSoon: true },
  {
    path: 'admin/users',
    group: 'Administration',
    title: 'Users',
    phase: 'Phase 2',
    features: ['Create and deactivate staff accounts', 'Assign roles', 'Reset passwords'],
  },
  {
    path: 'admin/roles',
    group: 'Administration',
    title: 'Roles & Permissions',
    phase: 'Phase 2',
    features: [
      'Super Admin, Manager, Pharmacist, Cashier and Inventory Operator roles',
      'Change what each role can view and manage',
    ],
  },
  {
    path: 'admin/settings',
    group: 'Administration',
    title: 'Settings',
    phase: 'Phase 2',
    features: ['Business name', 'Currency and timezone', 'Near-expiry warning period'],
  },
]
