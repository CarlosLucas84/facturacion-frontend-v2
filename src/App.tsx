import { useEffect, useState } from 'react'
import './App.css'

const BACKEND_URL = 'https://facturacion-backend-v1-qf0d.onrender.com'

interface StatusResponse {
  status: 'ok' | 'error'
  message: string
  timestamp?: string
  detail?: string
}

type FetchState = 'idle' | 'loading' | 'success' | 'error'

function App() {
  const [data, setData] = useState<StatusResponse | null>(null)
  const [fetchState, setFetchState] = useState<FetchState>('idle')
  const [errorMsg, setErrorMsg] = useState<string>('')

  const checkStatus = async () => {
    setFetchState('loading')
    setData(null)
    setErrorMsg('')

    try {
      const res = await fetch(`${BACKEND_URL}/status`)
      const json: StatusResponse = await res.json()
      setData(json)
      setFetchState(res.ok ? 'success' : 'error')
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error de red desconocido')
      setFetchState('error')
    }
  }

  useEffect(() => {
    checkStatus()
  }, [])

  return (
    <main className="container">
      <h1>Estado del Servidor</h1>
      <p className="subtitle">
        Consultando: <code>{BACKEND_URL}/status</code>
      </p>

      <button onClick={checkStatus} disabled={fetchState === 'loading'}>
        {fetchState === 'loading' ? 'Consultando…' : 'Actualizar'}
      </button>

      <div className="card">
        {fetchState === 'idle' && <p className="neutral">Esperando consulta…</p>}

        {fetchState === 'loading' && (
          <p className="neutral">⏳ Conectando con el servidor…</p>
        )}

        {fetchState === 'error' && !data && (
          <div className="status-badge error">
            <span className="dot" />
            <div>
              <strong>Error de conexión</strong>
              <p>{errorMsg}</p>
            </div>
          </div>
        )}

        {data && (
          <div className={`status-badge ${data.status === 'ok' ? 'ok' : 'error'}`}>
            <span className="dot" />
            <div>
              <strong>{data.status === 'ok' ? '✅ Servidor OK' : '❌ Error'}</strong>
              <p>{data.message}</p>
              {data.timestamp && (
                <p className="meta">
                  {new Date(data.timestamp).toLocaleString('es-AR')}
                </p>
              )}
              {data.detail && <p className="meta detail">{data.detail}</p>}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}

export default App
