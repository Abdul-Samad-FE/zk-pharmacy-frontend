import { Alert, Button } from 'antd'
import styled from 'styled-components'

const Box = styled.div`
  padding: 12px;
`

export function ErrorState({ error, onRetry }) {
  return (
    <Box>
      <Alert
        type="error"
        showIcon
        title={error.message}
        description={error.requestId && `Support reference: ${error.requestId}`}
        action={
          <Button size="small" onClick={() => onRetry()}>
            Try again
          </Button>
        }
      />
    </Box>
  )
}
