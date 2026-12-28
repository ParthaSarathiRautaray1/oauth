import { createContext, useContext, useState, type ReactNode } from 'react'
import { Navigate } from 'react-router'
import { passwordLogin, setAccessToken, type ApiError, type User } from './api'

type Auth = {
  user: User | null
  // Both return null on success, or the error to show in the form
  login: (body: object) => Promise<ApiError | null>
  register: (body: object) => Promise<ApiError | null>
  logout: () => void
}

const AuthContext = createContext<Auth | null>(null)

export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth must be used inside <AuthProvider>')
  return auth
}

export function AuthProvider({ children }: { children: ReactNode }) {
  // Empty again after every reload: memory is wiped, and nothing asks the server who we are.
  // Gate 05 adds a refreshSession() call here, on page load.
  const [user, setUser] = useState<User | null>(null)

  async function start(path: '/auth/login' | '/auth/register', body: object) {
    const r = await passwordLogin(path, body)
    if (!r.ok) return r.error
    setUser(r.data)
    return null
  }

  const value: Auth = {
    user,
    login: (body) => start('/auth/login', body),
    register: (body) => start('/auth/register', body),
    // Nothing to tell the server: once the browser forgets the token, it is gone.
    // Gate 05 adds a POST /auth/logout that cancels the refresh token.
    logout: () => {
      setAccessToken(null)
      setUser(null)
    },
  }
  return <AuthContext value={value}>{children}</AuthContext>
}

// Hides pages in the browser. This is convenience, not security: the API does the real check.
export function Protected({ children }: { children: ReactNode }) {
  return useAuth().user ? children : <Navigate to="/login" replace />
}
