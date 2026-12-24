/** Screens that exist in the navigation but are not built yet. */
export const plannedModules = [
  {
    path: 'inventory/stock',
    group: 'Inventory',
    title: 'Stock Overview',
    permission: 'inventory.view',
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
    permission: 'inventory.view',
    phase: 'Phase 4',
    features: [
      'Complete, unalterable movement history',
      'Filter by date range, product and batch',
    ],
  },
  { path: 'sales', group: 'Operations', title: 'Sales', comingSoon: true },
  { path: 'sales/history', group: 'Operations', title: 'Sales History', comingSoon: true },
]
