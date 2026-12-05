import 'leaflet/dist/leaflet.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from '@/app/App.jsx'
import { iniciarTema } from '@/shared/hooks/useTema.js'
import './index.css'

iniciarTema()

// T-086: Service Worker solo en producción (en dev chocaría con el HMR). Le pasa lo ya cargado en esta visita.
if (import.meta.env.PROD && 'serviceWorker' in navigator)
  window.addEventListener('load', () =>
    navigator.serviceWorker
      .register('/sw.js')
      .then(() => navigator.serviceWorker.ready)
      .then((reg) =>
        reg.active.postMessage(performance.getEntriesByType('resource').map((r) => r.name)),
      )
      .catch(() => {}),
  )

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
