import { useSyncExternalStore } from 'react'
import { network } from '../api'

// Every request the app sends, with the status and the raw JSON answer
export function NetworkLog() {
  const log = useSyncExternalStore(network.subscribe, network.get)
  return (
    <section className="card log">
      <div className="log-head">
        <h2>Network</h2>
        {log.length > 0 && (
          <button className="link" onClick={network.clear}>
            Clear
          </button>
        )}
      </div>
      {log.length === 0 ? (
        <p className="muted">Every request the app sends shows up here, with the status and the raw JSON answer.</p>
      ) : (
        <ol className="entries">
          {log.map((e) => (
            <li key={e.id} className="entry">
              <div className="entry-head">
                <span className={`badge s${String(e.status)[0]}`}>{e.status || 'ERR'}</span>
                <span className="mono">
                  {e.method} {e.path}
                </span>
                <span className="muted ms">
                  {e.sentToken ? 'Bearer · ' : ''}
                  {e.ms} ms
                </span>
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
  )
}
