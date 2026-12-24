import { createContext, useContext } from 'react'

export const AuthContext = createContext(null)

/** `{ status, user, notice, error, can, signIn, signOut, retry, passwordChanged }` */
export function useAuth() {
  return useContext(AuthContext)
}
