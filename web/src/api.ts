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

export type Exchange = {
  method: string
  path: string
  requestBody?: unknown
  status: number
  ms: number
  responseBody: unknown
}

export type Result<T> = { ok: true; data: T } | { ok: false; error: ApiError }

export async function api<T>(
  method: 'GET' | 'POST',
  path: string,
  body: unknown,
  onExchange: (e: Exchange) => void,
): Promise<Result<T>> {
  const started = performance.now()
  let status = 0
  let responseBody: unknown = null
  try {
    const headers = new Headers()
    if (body !== undefined) headers.set('content-type', 'application/json')
    if (accessToken) headers.set('authorization', `Bearer ${accessToken}`)
    const res = await fetch(path, {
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
  onExchange({ method, path, requestBody: shown, status, ms: Math.round(performance.now() - started), responseBody })

  if (status >= 200 && status < 300) return { ok: true, data: responseBody as T }
  const err = (responseBody as { error?: ApiError } | null)?.error
  return { ok: false, error: err ?? { code: 'UNKNOWN', message: `Request failed (${status})` } }
}
