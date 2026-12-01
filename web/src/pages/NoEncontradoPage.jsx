import { Link } from 'react-router'

export default function NoEncontradoPage() {
  return (
    <main className="grid min-h-screen place-items-center p-6 text-center">
      <div>
        <h1 className="text-2xl font-semibold">No encontramos esa página</h1>
        <p className="mt-2">Puede que el enlace haya cambiado.</p>
        <Link to="/" className="mt-4 inline-block min-h-11 rounded-lg px-4 py-2 underline">
          Volver al mapa
        </Link>
      </div>
    </main>
  )
}
