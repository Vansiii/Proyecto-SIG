import { LogOut, Menu, Moon, Sun } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation, useMatches } from 'react-router'
import { useAuth } from '@/features/auth'
import IconButton from '@/shared/components/ui/IconButton.jsx'
import { cx } from '@/shared/lib/cx.js'
import { fadeUp } from '@/shared/config/motion.js'
import { useTema } from '@/shared/hooks/useTema.js'
import SidebarAdmin from './SidebarAdmin.jsx'
import { SECCIONES } from './secciones.js'

const CLAVE_TEMA = 'sig_tema'

// S3: el admin abre en claro salvo que la persona ya haya elegido tema; al salir se restaura el público (oscuro).
function useTemaClaroPorDefecto() {
  useEffect(() => {
    if (localStorage.getItem(CLAVE_TEMA)) return
    document.documentElement.classList.remove('dark')
    return () => document.documentElement.classList.add('dark')
  }, [])
}

const SUB = { atributos: 'Atributos', digitalizar: 'Digitalizar' }

function Migas({ pathname }) {
  // La sección más larga que contiene la ruta: /admin/organos/3/atributos sigue bajo «Órganos».
  const actual = SECCIONES.filter(
    (s) => s.ruta === pathname || pathname.startsWith(`${s.ruta}/`),
  ).sort((a, b) => b.ruta.length - a.ruta.length)[0]
  const sub = pathname.match(/\/(atributos|digitalizar)$/)?.[1]
  return (
    <nav aria-label="Migas de pan" className="text-sm">
      {/* Celular: solo la página actual (las migas completas partían la cabecera y empujaban «Cerrar sesión»). */}
      <ol className="flex items-center gap-2 max-sm:[&>li:last-child>span[aria-hidden]]:hidden max-sm:[&>li:not(:last-child)]:hidden">
        <li>
          <Link to="/admin" className="text-text-muted hover:text-text">
            Administración
          </Link>
        </li>
        {actual && actual.ruta !== '/admin' && (
          <li
            aria-current={sub && actual.ruta !== pathname ? undefined : 'page'}
            className="font-semibold"
          >
            <span aria-hidden className="text-text-muted mr-2">
              /
            </span>
            {sub && actual.ruta !== pathname ? (
              <Link to={actual.ruta} className="text-text-muted hover:text-text font-normal">
                {actual.etiqueta}
              </Link>
            ) : (
              actual.etiqueta
            )}
          </li>
        )}
        {sub && actual?.ruta !== pathname && (
          <li aria-current="page" className="font-semibold">
            <span aria-hidden className="text-text-muted mr-2">
              /
            </span>
            {SUB[sub]}
          </li>
        )}
      </ol>
    </nav>
  )
}

export default function AdminLayout() {
  useTemaClaroPorDefecto()
  const { pathname } = useLocation()
  const { usuario, logout } = useAuth()
  const { tema, alternar } = useTema()
  const [colapsada, setColapsada] = useState(false)
  const [abierta, setAbierta] = useState(false)
  const pantallaCompleta = useMatches().some((m) => m.handle?.pantallaCompleta)

  return (
    <div className={cx('bg-bg flex', pantallaCompleta ? 'h-dvh overflow-hidden' : 'min-h-dvh')}>
      <SidebarAdmin
        colapsada={colapsada}
        onColapsar={() => setColapsada((c) => !c)}
        abierta={abierta}
        onCerrar={() => setAbierta(false)}
      />
      {abierta && (
        <button
          type="button"
          aria-label="Cerrar menú"
          onClick={() => setAbierta(false)}
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
        />
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-border bg-surface flex min-h-14 items-center gap-2 border-b px-3 print:hidden">
          <IconButton
            icon={Menu}
            label="Abrir menú"
            className="md:hidden"
            onClick={() => setAbierta(true)}
          />
          <Migas pathname={pathname} />
          <div className="ml-auto flex items-center gap-1">
            <span className="text-text-muted hidden text-sm sm:inline">{usuario.nombre}</span>
            <IconButton
              icon={tema === 'oscuro' ? Sun : Moon}
              label="Cambiar tema"
              onClick={(e) => alternar(e.currentTarget)}
            />
            <IconButton icon={LogOut} label="Cerrar sesión" onClick={logout} />
          </div>
        </header>
        <motion.main
          key={pathname}
          {...fadeUp}
          className={pantallaCompleta ? 'relative min-h-0 flex-1' : 'flex-1 p-4 md:p-6'}
        >
          <Outlet />
        </motion.main>
      </div>
    </div>
  )
}
