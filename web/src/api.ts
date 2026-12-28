export type User = { id: string; email: string; name: string; createdAt: string; roles: string[] }
export type Login = { user: User; accessToken: string }

// The access token lives in this variable only. Not in localStorage, not in a cookie.
// A reload empties it, so F5 logs you out. Gate 05 fixes that with a refresh token.
let accessToken: string | null = null
export const getAccessToken = () => accessToken
export const setAccessToken = (token: string | null) => {
  accessToken = token
}

export type ApiError = {
  code: string
  message: string
  fields?: Record<string, string[] | undefined>
}

export type Result<T> = { ok: true; data: T } | { ok: false; error: ApiError }

/* ---------- network log: every request, for the panel on the right ---------- */

export type Exchange = {
  id: number
  method: string
  path: string
  requestBody?: unknown
  sentToken: boolean
  status: number
  ms: number
  responseBody: unknown
}

let exchanges: Exchange[] = []
let nextId = 1
const listeners = new Set<() => void>()
export const network = {
  subscribe: (fn: () => void) => {
    listeners.add(fn)
    return () => void listeners.delete(fn)
  },
  get: () => exchanges,
  clear: () => {
    exchanges = []
    listeners.forEach((fn) => fn())
  },
}
function record(e: Omit<Exchange, 'id'>) {
  exchanges = [{ ...e, id: nextId++ }, ...exchanges].slice(0, 20)
  listeners.forEach((fn) => fn())
}

/* ---------- one function for every request ---------- */

export async function api<T>(method: 'GET' | 'POST', path: string, body?: unknown): Promise<Result<T>> {
  const started = performance.now()
  const sentToken = Boolean(accessToken)
  let status = 0
  let responseBody: unknown = null
  try {
    const headers = new Headers()
    if (body !== undefined) headers.set('content-type', 'application/json')
    if (accessToken) headers.set('authorization', `Bearer ${accessToken}`)
    const res = await fetch(`/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    status = res.status
    responseBody = await res.json().catch(() => null)
  } catch {
    responseBody = { error: { code: 'NETWORK', message: 'Cannot reach the API. Is it running on :4000?' } }
  }

  const shown =
    body && typeof body === 'object' && 'password' in body ? { ...body, password: '••••••••' } : body
  record({ method, path: `/api${path}`, requestBody: shown, sentToken, status, ms: Math.round(performance.now() - started), responseBody })

  if (status >= 200 && status < 300) return { ok: true, data: responseBody as T }
  const err = (responseBody as { error?: ApiError } | null)?.error
  return { ok: false, error: err ?? { code: 'UNKNOWN', message: `Request failed (${status})` } }
}

// Register and login both answer { user, accessToken }. Keep the token, hand back the user.
export async function passwordLogin(path: '/auth/login' | '/auth/register', body: object): Promise<Result<User>> {
  const r = await api<Login>('POST', path, body)
  if (!r.ok) return r
  setAccessToken(r.data.accessToken)
  return { ok: true, data: r.data.user }
}
