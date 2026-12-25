/**
 * The two places where products are sold. Each has its own products, bills and permissions.
 * `path` is the same in the application and in the API.
 */
export const SECTIONS = {
  general: {
    path: '/sales',
    permission: 'sales',
    newTitle: 'New Sale',
    newDescription: 'General medicine. Stock that expires first is sold first.',
    cartTitle: 'This sale',
    productsTitle: 'Products',
    completeText: 'Complete sale',
    completedTitle: 'Sale completed',
    historyTitle: 'Sales History',
    historyDescription:
      'Completed sales, newest first. Open one to print it again or return items.',
    emptyText: 'No sales yet',
    customer: 'Customer',
  },
  cesarean: {
    path: '/cesarean',
    permission: 'cesarean',
    newTitle: 'New Bill',
    newDescription: 'Surgical products for a cesarean section. Stock that expires first is used first.',
    cartTitle: 'This bill',
    productsTitle: 'Surgical products',
    completeText: 'Complete bill',
    completedTitle: 'Bill completed',
    historyTitle: 'Bill History',
    historyDescription:
      'Cesarean section bills, newest first. Open one to print it again or return items.',
    emptyText: 'No bills yet',
    customer: 'Patient',
    receiptTitle: 'Cesarean Section',
  },
}
