import styled from 'styled-components'

const Box = styled.div`
  padding: 24px 16px;
  text-align: center;

  strong {
    display: block;
    color: ${({ theme }) => theme.color.text};
    font-weight: 500;
  }

  span {
    color: ${({ theme }) => theme.color.textSecondary};
  }
`

export function EmptyState({ title, hint }) {
  return (
    <Box>
      <strong>{title}</strong>
      {hint && <span>{hint}</span>}
    </Box>
  )
}
