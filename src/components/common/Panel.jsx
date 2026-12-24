import styled from 'styled-components'

const Section = styled.section`
  min-width: 0;
  background: ${({ theme }) => theme.color.surface};
  border: 1px solid ${({ theme }) => theme.color.border};
  border-radius: ${({ theme }) => theme.radius};

  > h2 {
    margin: 0;
    padding: 11px 16px;
    border-bottom: 1px solid ${({ theme }) => theme.color.border};
    color: ${({ theme }) => theme.color.navy};
    font-size: 15px;
    font-weight: 600;
  }
`

const Body = styled.div`
  padding: ${({ $flush }) => ($flush ? 0 : '16px')};
`

/** Bordered section. `flush` lets tables and lists reach the edges. */
export function Panel({ title, flush = false, children }) {
  return (
    <Section>
      {title && <h2>{title}</h2>}
      <Body $flush={flush}>{children}</Body>
    </Section>
  )
}
