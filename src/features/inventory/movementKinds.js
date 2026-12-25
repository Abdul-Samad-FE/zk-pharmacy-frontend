/** Reasons for a stock change, as shown in forms and history. */
export const MOVEMENT_KINDS = {
  received: 'New stock',
  opening: 'Opening stock',
  returned: 'Returned',
  sold: 'Sold',
  sale_return: 'Returned by customer',
  sale_deleted: 'Sale deleted',
  sale_restored: 'Sale restored',
  issued: 'Issued',
  damaged: 'Damaged',
  expired: 'Expired',
  lost: 'Lost',
  counted: 'Count correction',
  reversal: 'Cancellation',
}

/** Tabs of the stock history, with the reasons in each. The server uses the same groups. */
export const MOVEMENT_GROUPS = {
  added: { label: 'Added Stock', kinds: ['received', 'opening', 'returned'] },
  counter: { label: 'Counter Stock', kinds: ['received'] },
  credit: { label: 'Credit Stock', kinds: ['received'] },
  sold: {
    label: 'Sold Stock',
    kinds: ['sold', 'sale_return', 'sale_deleted', 'sale_restored'],
  },
}

export const kindOptions = (...kinds) =>
  kinds.map((value) => ({ value, label: MOVEMENT_KINDS[value] }))

export const batchName = (batch) => batch.batch_number ?? 'No batch number'
