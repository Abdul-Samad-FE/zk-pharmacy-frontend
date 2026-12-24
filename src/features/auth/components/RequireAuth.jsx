import { Spin } from 'antd'
import { Navigate, Outlet, useLocation } from 'react-router'
import styled from 'styled-components'

import { ErrorState } from '../../../components/feedback/ErrorState'
import { useAuth } from '../AuthContext'

const Center = styled.div`
  display: grid;
  place-content: center;
  min-height: 100vh;
  padding: 20px;
`

/** Lets signed-in users through and sends everyone else to the right place. */
export function RequireAuth() {
  const { status, user, error, retry } = useAuth()
  const location = useLocation()

  if (status === 'loading') {
    return (
      <Center>
        <Spin size="large" aria-label="Loading" />
      </Center>
    )
  }
  if (status === 'unreachable') {
    return (
      <Center>
        <ErrorState error={error} onRetry={retry} />
      </Center>
    )
  }
  if (status === 'signedOut') {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  if (user.must_change_password && location.pathname !== '/account/password') {
    return <Navigate to="/account/password" replace />
  }
  return <Outlet />
}
