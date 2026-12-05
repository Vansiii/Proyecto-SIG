import { Map as IconoMapa, Undo2 } from 'lucide-react'
import { Link } from 'react-router'
import LogoUagrm from '@/shared/components/ui/LogoUagrm.jsx'

// 404 y error de ruta con la voz del directorio: un sendero punteado que se pierde fuera del plano.
// En el error se recarga el documento: si falló la descarga de un chunk, el router no sirve.
function Extravio({ codigo, titulo, texto, recargar = false }) {
  return (
    <main className="bg-azul-800 relative grid min-h-dvh place-items-center overflow-hidden p-6 text-white">
      <span aria-hidden className="bg-rojo-600 absolute inset-x-0 top-0 h-1.5" />
      <svg
        aria-hidden
        viewBox="0 0 400 300"
        className="absolute inset-0 size-full opacity-[0.14]"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        stroke="currentColor"
      >
        <path
          d="M-20 240C60 200 90 120 170 130s120 90 190 40 80-110 80-110"
          strokeDasharray="2 10"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path d="M40 40h80v50H40zM260 200h70v60h-70zM150 220h50v40h-50z" strokeWidth="1.5" />
      </svg>
      <div className="relative max-w-md">
        <div className="mb-10">
          <LogoUagrm fondo="oscuro" tamano="lg" />
        </div>
        <p className="text-rojo-300 font-mono text-sm font-semibold tracking-[0.2em]">{codigo}</p>
        <h1 className="font-display mt-2 text-[44px] leading-[1.05] font-semibold md:text-[56px]">
          {titulo}
        </h1>
        <p className="mt-4 text-white/75">{texto}</p>
        <div className="mt-8 flex flex-wrap gap-2">
          <Link
            to="/"
            aria-label="Abrir el mapa"
            reloadDocument={recargar}
            className="relleno-primario inline-flex min-h-13 items-center gap-2 rounded-md px-6 text-lg font-semibold transition motion-safe:hover:-translate-y-px"
          >
            <IconoMapa aria-hidden className="size-5" strokeWidth={1.75} />
            Mapa
          </Link>
          <Link
            to="/inicio"
            aria-label="Ir a la portada"
            reloadDocument={recargar}
            className="inline-flex min-h-13 items-center gap-2 rounded-md px-6 text-lg font-semibold text-white transition hover:bg-white/10"
          >
            <Undo2 aria-hidden className="size-5" strokeWidth={1.75} />
            Portada
          </Link>
        </div>
      </div>
    </main>
  )
}

export default function NoEncontradoPage() {
  return (
    <Extravio
      codigo="ERROR 404"
      titulo="Este rincón no está en el plano."
      texto="Puede que el enlace haya cambiado o que el órgano ya no exista. Volvamos a un lugar conocido."
    />
  )
}

export function ErrorRuta() {
  return (
    <Extravio
      codigo="ALGO FALLÓ"
      titulo="Nos desviamos del sendero."
      texto="La página no pudo cargarse, quizá por la conexión o por una versión nueva de la aplicación. Volver a entrar suele resolverlo."
      recargar
    />
  )
}
