import styled from 'styled-components'

const List = styled.dl`
  display: flex;
  flex-wrap: wrap;
  gap: 8px 32px;
  margin: 0;
  padding: 4px 12px 14px;

  dt {
    color: ${({ theme }) => theme.color.textSecondary};
    font-size: 13px;
  }

  dd {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  small {
    color: ${({ theme }) => theme.color.textSecondary};
    font-size: 13px;
    font-weight: 400;
  }
`

/** Totals of the whole report, not only of the page on screen. `items`: [label, value, note]. */
export function Totals({ items }) {
  return (
    <List>
      {items.map(([label, value, note]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>
            {value} {note && <small>{note}</small>}
          </dd>
        </div>
      ))}
    </List>
  )
}
