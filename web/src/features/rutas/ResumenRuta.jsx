import { Clock, FireExtinguisher, HeartPulse, Ruler } from 'lucide-react'
import StatTile from '@/shared/components/ui/StatTile.jsx'

// S4: métricas con contador (M8) y chips de seguridad del trayecto.
export default function ResumenRuta({ ruta }) {
  const n = (tipo) => ruta.seguridad.features.filter((f) => f.properties.tipo === tipo).length
  const extintores = n('extintor')
  const medicos = n('centro_medico')
  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-2">
        <StatTile
          valor={Math.round(ruta.distanciaM)}
          unidad="m"
          etiqueta="Distancia"
          icon={Ruler}
        />
        <StatTile valor={ruta.tiempoMin} unidad="min" etiqueta="A pie" icon={Clock} />
      </div>
      <ul className="flex flex-wrap gap-2" aria-label="Seguridad en el trayecto">
        <li className="border-border bg-surface inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-sm">
          <FireExtinguisher aria-hidden className="text-rojo-600 size-4" />
          {extintores} {extintores === 1 ? 'extintor' : 'extintores'}
        </li>
        <li className="border-border bg-surface inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-sm">
          <HeartPulse aria-hidden className="text-exito-fg size-4" />
          {medicos} {medicos === 1 ? 'centro médico' : 'centros médicos'}
        </li>
      </ul>
    </div>
  )
}
