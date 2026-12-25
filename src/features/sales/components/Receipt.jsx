import styled from 'styled-components'

import { formatDateTime } from '../../../utils/dateTime'
import { formatAmount, formatPlainAmount, fromPaisa, toPaisa } from '../../../utils/money'
import { PAYMENT_METHODS } from '../paymentMethods'
import { receiptLines } from '../saleMath'
import { SECTIONS } from '../sections'

// As wide as an 80 mm roll on screen. The sizes depend on the width of the paper, so the
// same receipt also fits a 58 mm roll.
const Paper = styled.article`
  container-type: inline-size;
  width: 74mm;
  max-width: 100%;
  margin: 0 auto;
  color: #000;
  font-variant-numeric: tabular-nums;

  > div {
    font-size: 12px;
    line-height: 1.4;
  }

  header {
    text-align: center;

    div {
      margin-top: 4px;
    }
  }

  h2 {
    margin: 0;
    font-size: 17px;
  }

  h3 {
    margin: 2px 0 0;
    font-size: 1.1em;
  }

  p {
    margin: 0;
  }

  table {
    width: 100%;
    margin-top: 6px;
    border-collapse: collapse;
  }

  th,
  td {
    padding: 3px 4px;
    border: 1px solid #000;
    text-align: right;
    vertical-align: top;
    white-space: nowrap;
  }

  th {
    font-weight: 600;
  }

  .name {
    width: 100%;
    text-align: left;
    overflow-wrap: anywhere;
    white-space: normal;
  }

  tr {
    break-inside: avoid;
  }

  dl {
    display: grid;
    grid-template-columns: 1fr auto;
    margin: 6px 0;
  }

  dd {
    margin: 0;
    text-align: right;
    white-space: nowrap;
  }

  .total {
    font-size: 15px;
    font-weight: 600;
  }

  footer {
    margin-top: 8px;
    text-align: center;
  }

  small {
    display: block;
    margin-top: 4px;
    font-size: 0.85em;
  }

  @container (max-width: 60mm) {
    > div {
      font-size: 10px;
    }

    h2 {
      font-size: 14px;
    }

    th,
    td {
      padding: 2px;
    }

    .total {
      font-size: 13px;
    }
  }
`

/** Printed as it is shown. The class name is used by the print rules in GlobalStyle. */
export function Receipt({ sale }) {
  const { customer, receiptTitle } = SECTIONS[sale.section]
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
      <div>
        <header>
          <h2>{sale.business_name}</h2>
          {sale.business_phone && <p>Phone: {sale.business_phone}</p>}
          {receiptTitle && <h3>{receiptTitle}</h3>}
          <div>
            <p>Invoice #: {sale.number}</p>
            <p>Date: {formatDateTime(sale.occurred_at)}</p>
            {sale.customer_name && (
              <p>
                {customer}: {sale.customer_name}
              </p>
            )}
            <p>User: {sale.user_name}</p>
          </div>
        </header>
        <table>
          <thead>
            <tr>
              <th>Qty</th>
              <th className="name">Name</th>
              <th>Price</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            {receiptLines(sale.items).map((line) => (
              <tr key={line.code}>
                <td>{line.quantity}</td>
                <td className="name">{line.name}</td>
                <td>{formatPlainAmount(line.price)}</td>
                <td>{formatPlainAmount(fromPaisa(line.amount))}</td>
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
        <footer>
          <p>Thank you</p>
          <small>
            This is a computer-generated receipt and does not require a signature or stamp.
          </small>
        </footer>
      </div>
    </Paper>
  )
}
