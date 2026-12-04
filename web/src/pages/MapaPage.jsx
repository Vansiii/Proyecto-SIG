import { useEffect, useRef, useState } from 'react'
import { Navigate, useLocation } from 'react-router'
import { Dialog } from '@/shared/components/ui/Dialog.jsx'
import { CLAVE_PORTADA } from '@/shared/config/constants.js'
import { useMediaQuery } from '@/shared/hooks/useMediaQuery.js'
import { useTema } from '@/shared/hooks/useTema.js'
import BuscadorFlotante from '@/features/mapa/BuscadorFlotante.jsx'
import ControlesMapa from '@/features/mapa/ControlesMapa.jsx'
import HojaInferior from '@/features/mapa/HojaInferior.jsx'
import CamaraRecorrido from '@/features/mapa/CamaraRecorrido.jsx'
import CapaCampus from '@/features/mapa/CapaCampus.jsx'
import CapasMapa from '@/features/mapa/CapasMapa.jsx'
import CapaQueHayAqui from '@/features/mapa/CapaQueHayAqui.jsx'
import { CapasExternasMapa } from '@/features/capas-externas'
import { CapaRuta } from '@/features/rutas'
import RecorridoOrganos from '@/features/mapa/RecorridoOrganos.jsx'
import EstadoMapa from '@/features/mapa/EstadoMapa.jsx'
import MapaBase from '@/features/mapa/MapaBase.jsx'
import PaletaComandos from '@/features/mapa/PaletaComandos.jsx'
import PrimeraVisita from '@/features/mapa/PrimeraVisita.jsx'
import SidePanel from '@/features/mapa/SidePanel.jsx'

const ATAJOS = [
  ['Ctrl K', 'Paleta de comandos'],
  ['/', 'Buscar'],
  ['T', 'Cambiar tema'],
  ['?', 'Esta ayuda'],
]

export default function MapaPage() {
  const { pathname } = useLocation()
  const escritorio = useMediaQuery('(min-width: 768px)')
  const { alternar } = useTema()
  const buscador = useRef(null)
  const mapaRef = useRef(null)
  const [paleta, setPaleta] = useState(false)
  const [ayuda, setAyuda] = useState(false)
  const portadaVista = !!sessionStorage.getItem(CLAVE_PORTADA)

  // Un enlace profundo cuenta como portada vista: no se vuelve a mostrar en la sesión.
  useEffect(() => {
    if (pathname !== '/') sessionStorage.setItem(CLAVE_PORTADA, '1')
  }, [pathname])

  useEffect(() => {
    const alTeclear = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        return setPaleta((p) => !p)
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.target.closest?.('input, textarea, [contenteditable], [role=dialog]')) return
      if (e.key === '/') {
        e.preventDefault()
        buscador.current?.focus()
      } else if (e.key.toLowerCase() === 't') alternar()
      else if (e.key === '?') setAyuda(true)
    }
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [alternar])

  if (pathname === '/' && !portadaVista) return <Navigate to="/inicio" replace />

  return (
    <EstadoMapa>
      <main className="fixed inset-0">
        <h1 className="sr-only">Mapa</h1>
        <MapaBase mapaRef={mapaRef}>
          <CapaCampus />
          <CapasMapa />
          <CamaraRecorrido />
          <CapasExternasMapa />
          <CapaQueHayAqui />
          <CapaRuta />
        </MapaBase>
        <BuscadorFlotante ref={buscador} onAbrirPaleta={() => setPaleta(true)} />
        <ControlesMapa mapaRef={mapaRef} />
        <PrimeraVisita />
        <RecorridoOrganos />
        {escritorio ? <SidePanel /> : <HojaInferior />}
        <PaletaComandos open={paleta} onOpenChange={setPaleta} onAtajos={() => setAyuda(true)} />
        <Dialog
          open={ayuda}
          onOpenChange={setAyuda}
          title="Atajos de teclado"
          description="Disponibles en el mapa."
        >
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
            {ATAJOS.map(([tecla, texto]) => (
              <div key={tecla} className="contents">
                <dt className="font-mono text-sm font-semibold">{tecla}</dt>
                <dd>{texto}</dd>
              </div>
            ))}
          </dl>
        </Dialog>
      </main>
    </EstadoMapa>
  )
}
