import styled from 'styled-components'

import { APP_NAME } from '../../constants/app'

const Header = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;

  h1 {
    margin: 0;
    color: ${({ theme }) => theme.color.navy};
    font-size: 22px;
    font-weight: 600;
    line-height: 1.3;
  }

  p {
    margin: 2px 0 0;
    color: ${({ theme }) => theme.color.textSecondary};
  }
`

export function PageHeader({ title, description, extra }) {
  return (
    <Header>
      <title>{`${title} | ${APP_NAME}`}</title>
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {extra}
    </Header>
  )
}
