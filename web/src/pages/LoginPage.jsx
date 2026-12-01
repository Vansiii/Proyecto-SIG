import { Suspense } from 'react'
import { Link } from 'react-router'
import { LoginForm } from '@/features/auth'

export default function LoginPage() {
  return (
    <main className="aurora grid min-h-screen place-items-center p-4">
      <div className="glass border-border shadow-3 w-full max-w-sm rounded-xl border p-6">
        <p className="text-text-muted text-sm font-semibold tracking-wide uppercase">UAGRM · SIG</p>
        <h1 className="font-display mt-1 mb-5 text-[28px] leading-[34px] font-semibold">
          Ingreso administrativo
        </h1>
        <Suspense>
          <LoginForm />
        </Suspense>
        <Link to="/" className="mt-5 inline-block min-h-11 py-2 text-sm underline">
          Volver al mapa
        </Link>
      </div>
    </main>
  )
}
