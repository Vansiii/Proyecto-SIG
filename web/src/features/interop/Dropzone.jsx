import { CircleX, FileUp } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { cx } from '@/shared/lib/cx.js'

export const ACEPTA = '.zip,.7z,.mpk,.lpk,.kml,.kmz,.geojson,.json,.csv'

// Texto de la skill arcmap-interop: ayuda para pedirle el archivo correcto a los otros grupos.
const FORMATOS = [
  ['File Geodatabase (.gdb)', 'Sí', 'Comprime la carpeta .gdb en un .zip'],
  ['Shapefile', 'Sí', '.zip con .shp, .shx, .dbf, .prj (y .cpg si existe)'],
  ['Map Package .mpk / Layer Package .lpk', 'Sí', 'Tal cual'],
  ['KML / KMZ, GeoJSON, CSV con lat/lon', 'Sí', 'Tal cual'],
  ['Documento de mapa .mxd', 'No', 'Pide: File → Share As → Map Package (.mpk)'],
  ['Archivo de capa .lyr', 'No', 'Pide el .lpk o la carpeta .gdb en .zip'],
  ['Personal Geodatabase .mdb', 'No', 'Pide: Export → To Geodatabase (File Geodatabase)'],
]

// DESIGN_SYSTEM §10: área punteada; arrastrando = borde rojo; error por formato debajo.
export default function Dropzone({ onArchivo, error, deshabilitada }) {
  const [encima, setEncima] = useState(false)
  const input = useRef(null)
  const idAyuda = useId()
  const elegir = (archivo) => archivo && !deshabilitada && onArchivo(archivo)
  return (
    <div className="flex flex-col gap-4">
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setEncima(true)
        }}
        onDragLeave={() => setEncima(false)}
        onDrop={(e) => {
          e.preventDefault()
          setEncima(false)
          elegir(e.dataTransfer.files?.[0])
        }}
        className={cx(
          'flex flex-col items-center gap-3 rounded-xl border-2 border-dashed p-6 text-center transition-colors duration-150 sm:p-10',
          encima
            ? 'border-rojo-500 bg-rojo-500/5 motion-safe:animate-pulse'
            : 'border-border bg-surface',
          error && 'border-error',
        )}
      >
        <span className="bg-azul-100 text-azul-800 grid size-14 place-items-center rounded-full">
          <FileUp aria-hidden className="size-7" strokeWidth={1.75} />
        </span>
        <p className="font-display text-lg font-semibold">
          Arrastra aquí el archivo del otro grupo
        </p>
        <p className="text-text-muted text-sm">
          .gdb o shapefile en .zip, .mpk, .lpk, .kml, .kmz, .geojson o .csv · hasta 100 MB
        </p>
        <button
          type="button"
          disabled={deshabilitada}
          onClick={() => input.current?.click()}
          aria-describedby={idAyuda}
          aria-label="Elegir archivo"
          className="bg-primary text-on-primary hover:bg-primary-hover min-h-11 rounded-md px-4 font-semibold disabled:opacity-50"
        >
          Elegir
        </button>
        <input
          ref={input}
          type="file"
          accept={ACEPTA}
          className="sr-only"
          tabIndex={-1}
          aria-label="Archivo de ArcMap"
          onChange={(e) => {
            elegir(e.target.files?.[0])
            e.target.value = ''
          }}
        />
      </div>
      {error && (
        <p role="alert" className="text-error flex items-start gap-2 text-sm">
          <CircleX aria-hidden className="mt-0.5 size-4 shrink-0" /> {error}
        </p>
      )}
      <details id={idAyuda} className="border-border bg-surface rounded-lg border p-3 text-sm">
        <summary className="min-h-8 cursor-pointer font-medium">¿Qué archivos acepta?</summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-left">
            <thead className="text-text-muted">
              <tr>
                <th className="py-1 pr-3 font-medium">Archivo de ArcMap</th>
                <th className="py-1 pr-3 font-medium">¿Se importa?</th>
                <th className="py-1 font-medium">Cómo</th>
              </tr>
            </thead>
            <tbody>
              {FORMATOS.map(([f, si, como]) => (
                <tr key={f} className="border-border border-t">
                  <th scope="row" className="py-1.5 pr-3 font-normal">
                    {f}
                  </th>
                  <td
                    className={cx(
                      'py-1.5 pr-3 font-medium',
                      si === 'Sí' ? 'text-exito-fg' : 'text-error',
                    )}
                  >
                    {si}
                  </td>
                  <td className="text-text-muted py-1.5">{como}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  )
}
