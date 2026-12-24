import styled from 'styled-components'

import { formatDateTime } from '../../../utils/dateTime'
import { formatAmount, fromPaisa, toPaisa } from '../../../utils/money'
import { PAYMENT_METHODS } from '../paymentMethods'
import { receiptLines } from '../saleMath'

// 72 mm is the printable width of common 80 mm receipt paper.
const Paper = styled.article`
  width: 72mm;
  max-width: 100%;
  margin: 0 auto;
  color: #000;
  font-size: 12px;
  font-variant-numeric: tabular-nums;

  header {
    margin-bottom: 8px;
    text-align: center;
  }

  h2 {
    margin: 0;
    font-size: 15px;
  }

  p {
    margin: 0;
  }

  table {
    width: 100%;
    border-block: 1px dashed #000;
    border-collapse: collapse;
  }

  td {
    padding: 3px 0;
    vertical-align: top;
  }

  td:last-child,
  dd {
    text-align: right;
    white-space: nowrap;
  }

  dl {
    display: grid;
    grid-template-columns: 1fr auto;
    margin: 6px 0;
  }

  dd {
    margin: 0;
  }

  .total {
    font-size: 15px;
    font-weight: 600;
  }

  footer {
    margin-top: 8px;
    text-align: center;
  }
`

/** Printed as it is shown. The class name is used by the print rules in GlobalStyle. */
export function Receipt({ sale }) {
  const rows = [
    ...(toPaisa(sale.discount) > 0n
      ? [
          ['Before discount', sale.subtotal],
          ['Discount', `-${sale.discount}`],
        ]
      : []),
    ['Total', sale.total, 'total'],
    ...(sale.amount_received
      ? [
          ['Cash received', sale.amount_received],
          ['Change', fromPaisa(toPaisa(sale.amount_received) - toPaisa(sale.total))],
        ]
      : []),
    ...(toPaisa(sale.refunded) > 0n ? [['Refunded', `-${sale.refunded}`]] : []),
  ]
  return (
    <Paper className="receipt" aria-label={`Receipt for invoice ${sale.number}`}>
      <header>
        <h2>{sale.business_name}</h2>
        <p>Invoice #: {sale.number}</p>
        <p>{formatDateTime(sale.occurred_at)}</p>
        {sale.customer_name && <p>Customer: {sale.customer_name}</p>}
      </header>
      <table>
        <tbody>
          {receiptLines(sale.items).map((line) => (
            <tr key={line.code}>
              <td>
                {line.name}
                <br />
                {line.quantity} × {formatAmount(line.price)}
              </td>
              <td>{formatAmount(fromPaisa(line.amount))}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <dl>
        {rows.map(([label, value, className]) => [
          <dt key={label} className={className}>
            {label}
          </dt>,
          <dd key={`${label} amount`} className={className}>
            {formatAmount(value)}
          </dd>,
        ])}
      </dl>
      <p>Paid by {PAYMENT_METHODS[sale.payment_method].toLowerCase()}</p>
      <footer>Thank you</footer>
    </Paper>
  )
}
