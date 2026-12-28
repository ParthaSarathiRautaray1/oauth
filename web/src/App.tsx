import { useEffect, useState, type FormEvent } from 'react'
import { api, getAccessToken, setAccessToken, type ApiError, type Exchange, type Login, type User } from './api'

type Tab = 'register' | 'login'

export default function App() {
  const [tab, setTab] = useState<Tab>('register')
  const [log, setLog] = useState<Exchange[]>([])
  const [user, setUser] = useState<User | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const record = (e: Exchange) => setLog((l) => [e, ...l].slice(0, 20))


  // Register and login both answer { user, accessToken }
  function onLogin(login: Login) {
    setAccessToken(login.accessToken)
    setUser(login.user)
    setNotice(null)
  }

  // Asks the API with the token in the Authorization header. No token → 401.
  async function loadMe() {
    const r = await api<{ user: User }>('GET', '/api/me', undefined, record)
    if (r.ok) setUser(r.data.user)
    else if (r.error.code !== 'TOKEN_MISSING') setUser(null)
  }

  // Nothing to tell the server: a Bearer token is gone once the browser forgets it
  function logout() {
    setAccessToken(null)
    setUser(null)
  }

  return (
    <div className="page">
      <header className="top">
        <h1>Auth lab</h1>
        <p className="muted">Gate 03 · Bearer token in memory</p>
      </header>

      <main className="grid">
        <section className="card">
          <div className="tabs" role="tablist">
            {(['register', 'login'] as const).map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={tab === t}
                className={tab === t ? 'tab active' : 'tab'}
                onClick={() => {
                  setTab(t)
                  setNotice(null)
                }}
              >
                {t === 'register' ? 'Register' : 'Log in'}
              </button>
            ))}
          </div>

          {tab === 'register' ? (
            <RegisterForm record={record} onDone={onLogin} />
          ) : (
            <LoginForm
              record={record}
              notice={notice}
              onDone={onLogin}
            />
          )}

          <div className="status">
            <h2>Who am I?</h2>
            {user ? (
              <dl>
                <dt>Name</dt>
                <dd>{user.name}</dd>
                <dt>Email</dt>
                <dd>{user.email}</dd>
                <dt>Id</dt>
                <dd className="mono">{user.id}</dd>
              </dl>
            ) : (
              <p className="muted">Not logged in.</p>
            )}
            {user && <TokenPanel />}
            <p className="hint">
              <code>Call /me</code> sends <code>Authorization: Bearer &lt;token&gt;</code>. The token lives in a
              JavaScript variable only, so pressing F5 logs you out (gate 05 fixes that). It expires after 15
              minutes: wait, then call /me again and get 401.
            </p>
            <div className="row">
              <button onClick={loadMe}>Call /me</button>
              <button onClick={logout} disabled={!user}>
                Log out
              </button>
            </div>
          </div>
        </section>

        <section className="card log">
          <div className="log-head">
            <h2>Network</h2>
            {log.length > 0 && (
              <button className="link" onClick={() => setLog([])}>
                Clear
              </button>
            )}
          </div>
          {log.length === 0 ? (
            <p className="muted">Every request the forms send shows up here, with the status and the raw JSON answer.</p>
          ) : (
            <ol className="entries">
              {log.map((e, i) => (
                <li key={log.length - i} className="entry">
                  <div className="entry-head">
                    <span className={`badge s${String(e.status)[0]}`}>{e.status || 'ERR'}</span>
                    <span className="mono">
                      {e.method} {e.path}
                    </span>
                    <span className="muted ms">{e.ms} ms</span>
                  </div>
                  {e.requestBody !== undefined && (
                    <pre>
                      <span className="label">sent</span>
                      {JSON.stringify(e.requestBody, null, 2)}
                    </pre>
                  )}
                  <pre>
                    <span className="label">got</span>
                    {JSON.stringify(e.responseBody, null, 2)}
                  </pre>
                </li>
              ))}
            </ol>
          )}
        </section>
      </main>
    </div>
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
  const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
  const claims = JSON.parse(atob(part))
  const left = Math.max(0, Math.round(claims.exp - now / 1000))
  return (
    <div>
      <h2>Your access token</h2>
      <p className="muted">
        {left > 0 ? `Expires in ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'Expired'}
      </p>
      <pre>{JSON.stringify(claims, null, 2)}</pre>
    </div>
  )
}

function RegisterForm({ record, onDone }: { record: (e: Exchange) => void; onDone: (l: Login) => void }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState<ApiError | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const r = await api<Login>('POST', '/api/auth/register', form, record)
    setBusy(false)
    if (r.ok) onDone(r.data)
    else setError(r.error)
  }

  return (
    // noValidate: let the SERVER's zod rules answer, so you can see the 400s
    <form onSubmit={submit} noValidate>
      <Field label="Name" value={form.name} onChange={(name) => setForm({ ...form, name })} errors={error?.fields?.name} autoComplete="name" />
      <Field label="Email" type="email" value={form.email} onChange={(email) => setForm({ ...form, email })} errors={error?.fields?.email} autoComplete="email" />
      <Field
        label="Password"
        type="password"
        value={form.password}
        onChange={(password) => setForm({ ...form, password })}
        errors={error?.fields?.password}
        autoComplete="new-password"
        help="At least 8 characters, at most 72 bytes."
      />
      {error && !error.fields && <p className="alert">{error.message}</p>}
      <button type="submit" className="primary" disabled={busy}>
        {busy ? 'Creating…' : 'Create account'}
      </button>
    </form>
  )
}

function LoginForm({
  record,
  notice,
  onDone,
}: {
  record: (e: Exchange) => void
  notice: string | null
  onDone: (l: Login) => void
}) {
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState<ApiError | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const r = await api<Login>('POST', '/api/auth/login', form, record)
    setBusy(false)
    if (r.ok) {
      onDone(r.data)
      setForm({ email: form.email, password: '' })
    } else setError(r.error)
  }

  return (
    <form onSubmit={submit} noValidate>
      {notice && <p className="success">{notice}</p>}
      <Field label="Email" type="email" value={form.email} onChange={(email) => setForm({ ...form, email })} errors={error?.fields?.email} autoComplete="email" />
      <Field
        label="Password"
        type="password"
        value={form.password}
        onChange={(password) => setForm({ ...form, password })}
        errors={error?.fields?.password}
        autoComplete="current-password"
      />
      {error && !error.fields && <p className="alert">{error.message}</p>}
      <button type="submit" className="primary" disabled={busy}>
        {busy ? 'Checking…' : 'Log in'}
      </button>
    </form>
  )
}

function Field(props: {
  label: string
  value: string
  onChange: (v: string) => void
  errors?: string[]
  type?: string
  autoComplete?: string
  help?: string
}) {
  const id = props.label.toLowerCase()
  const bad = props.errors && props.errors.length > 0
  return (
    <div className="field">
      <label htmlFor={id}>{props.label}</label>
      <input
        id={id}
        type={props.type ?? 'text'}
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        autoComplete={props.autoComplete}
        aria-invalid={bad || undefined}
        aria-describedby={bad ? `${id}-err` : undefined}
      />
      {bad ? (
        <p id={`${id}-err`} className="field-error">
          {props.errors!.join(' · ')}
        </p>
      ) : (
        props.help && <p className="help">{props.help}</p>
      )}
    </div>
  )
}
