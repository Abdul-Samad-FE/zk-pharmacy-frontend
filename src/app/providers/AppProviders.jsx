import { QueryClientProvider } from '@tanstack/react-query'
import { App as AntApp, ConfigProvider } from 'antd'
import { ThemeProvider } from 'styled-components'

import { antdTheme } from '../../styles/antdTheme'
import { GlobalStyle } from '../../styles/GlobalStyle'
import { tokens } from '../../styles/tokens'

export function AppProviders({ client, children }) {
  return (
    <QueryClientProvider client={client}>
      <ThemeProvider theme={tokens}>
        <ConfigProvider theme={antdTheme}>
          <GlobalStyle />
          <AntApp>{children}</AntApp>
        </ConfigProvider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}
