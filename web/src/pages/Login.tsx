import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router'
import type { ApiError } from '../api'
import { useAuth } from '../auth'

export function Login() {
  const { user, login, register } = useAuth()
  const [isNew, setIsNew] = useState(false)
  const [error, setError] = useState<ApiError | null>(null)
  const [busy, setBusy] = useState(false)

  // Already logged in? Then this page has nothing to do.
  if (user) return <Navigate to="/dashboard" replace />

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const form = Object.fromEntries(new FormData(e.currentTarget))
    const err = await (isNew ? register(form) : login(form))
    // On success the user is set and the <Navigate> above sends us to /dashboard
    if (err) {
      setError(err)
      setBusy(false)
    }
  }

  const fields = error?.fields
  return (
    <section className="card">
      <h1 className="card-title">{isNew ? 'Create account' : 'Log in'}</h1>

      {/* noValidate: let the SERVER's zod rules answer, so you can see the 400s */}
      <form onSubmit={onSubmit} noValidate key={isNew ? 'new' : 'old'}>
        {isNew && <Field name="name" label="Name" autoComplete="name" errors={fields?.name} />}
        <Field name="email" label="Email" type="email" autoComplete="email" errors={fields?.email} />
        <Field
          name="password"
          label="Password"
          type="password"
          // Lets password managers offer to save a new password, or fill the saved one
          autoComplete={isNew ? 'new-password' : 'current-password'}
          errors={fields?.password}
          help={isNew ? 'At least 8 characters, at most 72 bytes.' : undefined}
        />
        {error && !fields && (
          <p role="alert" className="alert">
            {error.message}
          </p>
        )}
        <button type="submit" className="primary" disabled={busy}>
          {busy ? 'Please wait…' : isNew ? 'Create account' : 'Log in'}
        </button>
      </form>

      {/* "Continue with Google" arrives at gate 07 */}

      <p className="switch">
        <button
          className="link"
          onClick={() => {
            setIsNew(!isNew)
            setError(null)
          }}
        >
          {isNew ? 'I already have an account' : 'I am new here'}
        </button>
      </p>
    </section>
  )
}

function Field(props: {
  name: string
  label: string
  type?: string
  autoComplete?: string
  errors?: string[]
  help?: string
}) {
  const id = `f-${props.name}`
  const bad = Boolean(props.errors?.length)
  return (
    <div className="field">
      <label htmlFor={id}>{props.label}</label>
      <input
        id={id}
        name={props.name}
        type={props.type ?? 'text'}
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
