import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useState } from 'react'

import { refreshSession, setAccessToken, setSessionHandlers } from '../../services/apiClient'
import * as authApi from './api/authApi'
import { AuthContext } from './AuthContext'

/** Holds who is signed in. Status: loading, signedIn, signedOut or unreachable. */
export function AuthProvider({ children }) {
  const queryClient = useQueryClient()
  const [state, setState] = useState({ status: 'loading', user: null })

  const endSession = useCallback(
    (notice) => {
      setAccessToken(null)
      // The next person on this computer must not see cached data.
      queryClient.clear()
      // A late reply after signing out must not replace the first outcome.
      setState((s) => (s.status === 'signedOut' ? s : { status: 'signedOut', user: null, notice }))
    },
    [queryClient],
  )

  const resume = useCallback(async () => {
    try {
      await refreshSession()
    } catch (error) {
      if (error.status === 401) endSession()
      else setState({ status: 'unreachable', user: null, error })
    }
  }, [endSession])

  useEffect(() => {
    setSessionHandlers({
      onRefreshed: (user) => setState({ status: 'signedIn', user }),
      onEnded: () => endSession('Your session has ended. Sign in again.'),
    })
    // State changes only after the request finishes.
    // oxlint-disable-next-line react/set-state-in-effect
    resume()
    return () => setSessionHandlers()
  }, [resume, endSession])

  const value = useMemo(
    () => ({
      ...state,
      can: (permission) => !permission || Boolean(state.user?.permissions.includes(permission)),
      retry: () => {
        setState({ status: 'loading', user: null })
        return resume()
      },
      signIn: async (credentials) => {
        const { access_token: token, user } = await authApi.login(credentials)
        queryClient.clear()
        setAccessToken(token)
        setState({ status: 'signedIn', user })
      },
      signOut: async () => {
        // If this fails the session is still open on the server, so the caller must know.
        await authApi.logout()
        endSession()
      },
      passwordChanged: () =>
        setState((s) => ({ ...s, user: { ...s.user, must_change_password: false } })),
    }),
    [state, resume, endSession, queryClient],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
