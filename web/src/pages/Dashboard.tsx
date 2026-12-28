import { useEffect, useState } from 'react'
import { api, getAccessToken, type User } from '../api'
import { useAuth } from '../auth'

export function Dashboard() {
  const { user, logout } = useAuth()
  const [me, setMe] = useState<string | null>(null)

  // Ask the API who we are. The token goes along in the Authorization header.
  async function callMe() {
    const r = await api<{ user: User }>('GET', '/me')
    setMe(r.ok ? `200: the API knows you as ${r.data.user.email}` : `${r.error.code}: ${r.error.message}`)
  }

  return (
    <section className="card">
      <header className="dash-head">
        <div>
          <h1 className="card-title">Hello, {user!.name}</h1>
          <p className="muted">{user!.email}</p>
        </div>
        <button onClick={logout}>Log out</button>
      </header>

      <TokenPanel />

      <div className="status">
        <h2>Ask the API</h2>
        <div className="row">
          <button onClick={callMe}>Call /api/me</button>
        </div>
        {me && <p className={me.startsWith('200') ? 'success' : 'alert'}>{me}</p>}
        <p className="hint">
          Wait until the token runs out, then call again: 401 <code>TOKEN_INVALID</code>. Press F5 and you are
          logged out, because the token lived in a JavaScript variable. Gate 05 fixes both.
        </p>
      </div>
    </section>
  )
}

// Shows what is inside your own access token. Reading needs no secret; only signing does.
function TokenPanel() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])

  const token = getAccessToken()
  if (!token) return null
  // base64url → base64, then decode. No key needed: a JWT is signed, not encrypted.
  const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
  const claims = JSON.parse(atob(part))
  const left = Math.max(0, Math.round(claims.exp - now / 1000))

  return (
    <div className="status">
      <h2>Your access token</h2>
      <p className={left > 0 ? 'muted' : 'alert'}>
        {left > 0 ? `Expires in ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'Expired'}
      </p>
      <pre className="claims">{JSON.stringify(claims, null, 2)}</pre>
    </div>
  )
}
