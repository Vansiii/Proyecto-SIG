import { ChevronRight, Download } from 'lucide-react'
import { Suspense, useState } from 'react'
import { useNavigate } from 'react-router'
import { useCapasExternas } from '@/features/capas-externas'
import { ExportarDialog } from '@/features/interop'
import Button from '@/shared/components/ui/Button.jsx'
import Switch from '@/shared/components/ui/Switch.jsx'
import { BASEMAPS } from '@/shared/config/basemaps.js'
import { TIPO_SEDE, TIPOS_ORGANO, TIPOS_PUNTO } from '@/shared/config/tiposOrgano.js'
import { useCampus } from './useCampus.js'
import { useMapa } from './useMapa.js'

const Grupo = ({ titulo, children }) => (
  <section className="mb-3">
    <h3 className="text-text-muted mb-1 px-2 text-xs font-semibold tracking-wide uppercase">
      {titulo}
    </h3>
    {children}
  </section>
)

// Leyenda interactiva (§9.3): glifo + etiqueta + interruptor; el cursor resalta sus elementos.
export default function PanelCapas() {
  const { ocultos, alternar, setResaltado, base, setBase, externas, alternarExterna } = useMapa()
  const { data: capasExternas } = useCapasExternas()
  const { data: campus } = useCampus()
  const navigate = useNavigate()
  const [exportando, setExportando] = useState(false)
  const fila = (clave, { etiqueta, color, Glifo }) => (
    <div
      key={clave}
      onMouseEnter={() => setResaltado(clave)}
      onMouseLeave={() => setResaltado(null)}
      className="flex items-center gap-2 px-2"
    >
      <span
        className="grid size-7 shrink-0 place-items-center rounded-full text-white"
        style={{ background: color }}
      >
        <Glifo aria-hidden className="size-4" />
      </span>
      <div className="flex-1">
        <Switch
          label={etiqueta}
          checked={!ocultos.has(clave)}
          onCheckedChange={() => alternar(clave)}
        />
      </div>
    </div>
  )
  const lineal = (clave, etiqueta, color) =>
    fila(clave, { etiqueta, color, Glifo: () => <span className="size-2 rounded-full bg-white" /> })
  return (
    <>
      <Grupo titulo="Órganos especiales">
        {Object.entries(TIPOS_ORGANO).map(([k, t]) => fila(k, t))}
      </Grupo>
      <Grupo titulo="Seguridad y servicios">
        {Object.entries(TIPOS_PUNTO).map(([k, t]) => fila(k, t))}
      </Grupo>
      <Grupo titulo="Edificios y senderos">
        {lineal('modulos', 'Módulos (edificios)', '#5B7FD1')}
        {lineal('ambientes', 'Ambientes de los órganos', '#1B2E74')}
        {lineal('senderos', 'Senderos', '#959DB2')}
      </Grupo>
      {campus?.sedes?.features.length > 0 && (
        <Grupo titulo="Sedes provinciales">
          {fila('sedes', { ...TIPO_SEDE, etiqueta: 'Mostrar en el mapa' })}
          {/* Lejos del campus: la lista lleva hasta cada una (el mapa vuela al abrir su ficha). */}
          <ul className="mt-1 flex flex-col">
            {campus.sedes.features.map(({ properties: s }) => (
              <li key={s.sigla}>
                <button
                  type="button"
                  onClick={() => navigate(`/sede/${s.sigla}`)}
                  className="hover:bg-surface-2 flex min-h-10 w-full items-center justify-between gap-2 rounded-md px-2 text-left text-sm transition"
                >
                  <span>
                    {s.nombre}
                    <span className="text-text-muted block text-xs">{s.municipio}</span>
                  </span>
                  <ChevronRight aria-hidden className="text-text-muted size-4 shrink-0" />
                </button>
              </li>
            ))}
          </ul>
        </Grupo>
      )}
      {capasExternas?.length > 0 && (
        <Grupo titulo="Otros grupos (ArcMap)">
          {capasExternas.map((c) => (
            <div key={c.id} className="flex items-center gap-2 px-2">
              <span
                aria-hidden
                className="size-7 shrink-0 rounded-full border-2 border-dashed"
                style={{ borderColor: c.estilo?.color, background: `${c.estilo?.color}33` }}
              />
              <div className="flex-1">
                <Switch
                  label={c.grupoOrigen ? `${c.nombre} · ${c.grupoOrigen}` : c.nombre}
                  checked={externas.has(c.id)}
                  onCheckedChange={() => alternarExterna(c.id)}
                />
              </div>
            </div>
          ))}
        </Grupo>
      )}
      <Grupo titulo="Descargar">
        <div className="px-2">
          <Button
            variant="glass"
            icon={Download}
            onClick={() => setExportando(true)}
            className="w-full"
            aria-label="Descargar datos"
          >
            Descargar
          </Button>
        </div>
      </Grupo>
      {exportando && (
        <Suspense fallback={null}>
          <ExportarDialog open onOpenChange={setExportando} />
        </Suspense>
      )}
      <Grupo titulo="Mapa base">
        <div role="radiogroup" aria-label="Mapa base" className="flex flex-wrap gap-2 px-2">
          {[['auto', 'Automático'], ...Object.entries(BASEMAPS).map(([k, b]) => [k, b.nombre])].map(
            ([k, nombre]) => (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={base === k}
                onClick={() => setBase(k)}
                className={`min-h-9 rounded-full border px-3 text-sm font-medium ${
                  base === k
                    ? 'bg-secondary text-on-secondary border-transparent'
                    : 'border-border hover:bg-surface-2'
                }`}
              >
                {nombre}
              </button>
            ),
          )}
        </div>
      </Grupo>
    </>
  )
}
