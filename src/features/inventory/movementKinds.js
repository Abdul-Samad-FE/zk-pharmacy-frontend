/** Reasons for a stock change, as shown in forms and history. */
export const MOVEMENT_KINDS = {
  received: 'New stock',
  opening: 'Opening stock',
  returned: 'Returned',
  sold: 'Sold',
  sale_return: 'Returned by customer',
  issued: 'Issued',
  damaged: 'Damaged',
  expired: 'Expired',
  lost: 'Lost',
  counted: 'Count correction',
  reversal: 'Cancellation',
}

export const kindOptions = (...kinds) =>
  kinds.map((value) => ({ value, label: MOVEMENT_KINDS[value] }))

export const batchName = (batch) => batch.batch_number ?? 'No batch number'
