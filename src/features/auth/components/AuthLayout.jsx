import styled from 'styled-components'

import { Brand } from '../../../components/common/Brand'
import { APP_NAME } from '../../../constants/app'

const Page = styled.div`
  display: grid;
  grid-template-rows: auto 1fr;
  min-height: 100vh;

  ${({ theme }) => theme.desktop} {
    grid-template-rows: none;
    grid-template-columns: minmax(320px, 2fr) 3fr;
  }
`

const BrandPanel = styled.header`
  padding: 20px;
  background: ${({ theme }) => theme.color.navy};
  color: ${({ theme }) => theme.color.onNavy};

  p {
    display: none;
    max-width: 34ch;
    margin: 20px 0 0;
    color: ${({ theme }) => theme.color.onNavyMuted};
  }

  ${({ theme }) => theme.desktop} {
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 48px;

    p {
      display: block;
    }
  }
`

const FormPanel = styled.main`
  display: grid;
  align-content: center;
  justify-items: center;
  padding: 32px 20px;
  background: ${({ theme }) => theme.color.surface};

  > div {
    width: 100%;
    max-width: 360px;
  }

  h1 {
    margin: 0 0 20px;
    color: ${({ theme }) => theme.color.navy};
    font-size: 22px;
    font-weight: 600;
  }
`

export function AuthLayout({ title, name = APP_NAME, children }) {
  return (
    <Page>
      <title>{`${title} | ${name}`}</title>
      <BrandPanel>
        <Brand large name={name} />
        <p>Products, expiry dates and stock in one place.</p>
      </BrandPanel>
      <FormPanel>
        <div>
          <h1>{title}</h1>
          {children}
        </div>
      </FormPanel>
    </Page>
  )
}
