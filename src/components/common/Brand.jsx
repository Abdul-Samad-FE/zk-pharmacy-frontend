import styled from 'styled-components'

import { APP_NAME } from '../../constants/app'

const Row = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: inherit;
  text-align: left;
`

const Name = styled.span`
  font-weight: 600;
  font-size: ${({ $large }) => ($large ? '18px' : '14px')};
  line-height: 1.25;
`

/** ZK mark and name. */
export function Brand({ name = APP_NAME, large = false }) {
  const size = large ? 44 : 34
  return (
    <Row>
      <img src="/favicon.svg" alt="" width={size} height={size} />
      <Name $large={large}>{name}</Name>
    </Row>
  )
}
