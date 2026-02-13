import React from 'react'
import { createRoot } from 'react-dom/client'

function useHealth() {
  const [health, setHealth] = React.useState({})
  React.useEffect(() => {
    const poll = () => fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:8089'}/api/health`, {
      headers: { 'X-API-Key': localStorage.getItem('MC_API_KEY') || '' }
    }).then(r => r.json()).then(setHealth).catch(() => setHealth({ error: 'unreachable' }))
    poll()
    const id = setInterval(poll, 10000)
    return () => clearInterval(id)
  }, [])
  return health
}

function App() {
  const [key, setKey] = React.useState(localStorage.getItem('MC_API_KEY') || '')
  const health = useHealth()
  return (
    <div style={{ fontFamily: 'system-ui', padding: 16 }}>
      <h1>Mission Control</h1>
      <label>API Key: <input value={key} onChange={e => setKey(e.target.value)} onBlur={() => localStorage.setItem('MC_API_KEY', key)} /></label>
      <pre>{JSON.stringify(health, null, 2)}</pre>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)
