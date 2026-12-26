import { Link } from 'react-router'
import styled from 'styled-components'

import { formatCount } from '../../utils/numbers'

const Grid = styled.dl`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1px;
  margin: 0 0 16px;
  overflow: hidden;
  background: ${({ theme }) => theme.color.surface};
  border: 1px solid ${({ theme }) => theme.color.border};
  border-radius: ${({ theme }) => theme.radius};

  ${({ theme }) => theme.desktop} {
    grid-template-columns: repeat(${({ $columns }) => $columns}, minmax(0, 1fr));
  }

  > div {
    padding: 12px 16px;
    /* Draws the 1px grid lines, and none around empty cells in a short last row. */
    box-shadow: 0 0 0 1px ${({ theme }) => theme.color.border};
  }

  dt {
    color: ${({ theme }) => theme.color.textSecondary};
    font-size: 13px;
  }

  dd {
    margin: 2px 0 0;
    font-size: 18px;
    font-weight: 600;
    overflow-wrap: anywhere;
    font-variant-numeric: tabular-nums;
    line-height: 1.3;

    ${({ theme }) => theme.desktop} {
      font-size: 22px;
    }
  }

  dd.hint {
    color: ${({ theme }) => theme.color.textSecondary};
    font-size: 12px;
    font-weight: 400;
  }

  dd a {
    color: inherit;
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 4px;
  }

  dd.warning {
    color: #b45309;
  }

  dd.danger,
  &.loan dd:not(.hint) {
    color: ${({ theme }) => theme.color.danger};
  }

  &.loan dd.paid {
    color: ${({ theme }) => theme.color.success};
  }

  dd.amount {
    margin-top: 0;
    font-size: 16px;
  }
`

/**
 * Headline figures: numbers, or text for amounts. `tone` colours a number above zero.
 * `loan` shows the numbers in red, to set borrowed money apart, or in green if `paid`.
 * `amount` is a second number, such as the money that belongs to a count.
 */
export function SummaryStrip({ figures, columns = 4, loan = false }) {
  return (
    <Grid $columns={columns} className={loan ? 'loan' : undefined}>
      {figures.map(({ label, value, amount, tone, paid, to, hint }) => {
        const text = typeof value === 'number' ? formatCount(value) : value
        return (
          <div key={label}>
            <dt>{label}</dt>
            <dd className={paid ? 'paid' : value > 0 ? tone : undefined}>
              {to ? <Link to={to}>{text}</Link> : text}
            </dd>
            {amount && <dd className="amount">{amount}</dd>}
            {hint && <dd className="hint">{hint}</dd>}
          </div>
        )
      })}
    </Grid>
  )
}
