import styled from 'styled-components'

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
    grid-template-columns: repeat(4, minmax(0, 1fr));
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
    font-size: 22px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    line-height: 1.3;
  }

  dd.unavailable {
    color: ${({ theme }) => theme.color.textSecondary};
    font-size: 14px;
    font-weight: 400;
    line-height: 28px;
  }
`

/** Headline figures. A figure without a value says so; it is never shown as zero. */
export function SummaryStrip({ figures }) {
  return (
    <Grid>
      {figures.map(({ label, value }) => (
        <div key={label}>
          <dt>{label}</dt>
          {value === undefined ? (
            <dd className="unavailable">Not available yet</dd>
          ) : (
            <dd>{value}</dd>
          )}
        </div>
      ))}
    </Grid>
  )
}
