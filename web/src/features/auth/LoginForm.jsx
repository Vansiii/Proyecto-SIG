import { useAnimate, useReducedMotion } from 'motion/react'
import { CircleX, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react'
import { useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import Button from '@/shared/components/ui/Button.jsx'
import Field from '@/shared/components/ui/Field.jsx'
import IconButton from '@/shared/components/ui/IconButton.jsx'
import { useAuth } from './useAuth.js'

export default function LoginForm() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const destino = useLocation().state?.from ?? '/admin'
  const reducido = useReducedMotion()
  const clave = useRef(null)
  const [scope, animar] = useAnimate()
  const [campos, setCampos] = useState({ correo: '', contrasena: '' })
  const [errores, setErrores] = useState({})
  const [fallo, setFallo] = useState(null)
  const [cargando, setCargando] = useState(false)
  const [ver, setVer] = useState(false)

  const cambiar = (e) => setCampos((c) => ({ ...c, [e.target.name]: e.target.value }))

  async function enviar(e) {
    e.preventDefault()
    setFallo(null)
    // CU-01 A2: campos vacíos se marcan y no se envía nada.
    const faltantes = {}
    if (!campos.correo.trim()) faltantes.correo = 'Ingresa tu correo'
    if (!campos.contrasena) faltantes.contrasena = 'Ingresa tu contraseña'
    setErrores(faltantes)
    if (Object.keys(faltantes).length) return

    setCargando(true)
    try {
      await login(campos.correo.trim(), campos.contrasena)
      navigate(destino, { replace: true })
    } catch (err) {
      // CU-01 A1: mensaje del servidor ("Credenciales incorrectas"), foco a la contraseña.
      setFallo(err.mensaje ?? 'No pudimos iniciar sesión')
      // Shake corto sin remontar el formulario (se conserva el correo escrito).
      if (!reducido) animar(scope.current, { x: [0, -8, 8, -5, 5, 0] }, { duration: 0.35 })
      setCampos((c) => ({ ...c, contrasena: '' }))
      clave.current?.focus()
    } finally {
      setCargando(false)
    }
  }

  return (
    <form ref={scope} onSubmit={enviar} noValidate className="flex flex-col gap-4">
      <Field
        label="Correo"
        name="correo"
        type="email"
        autoComplete="username"
        value={campos.correo}
        onChange={cambiar}
        error={errores.correo}
        icono={Mail}
        placeholder="nombre@uagrm.edu.bo"
      />
      <Field
        ref={clave}
        label="Contraseña"
        name="contrasena"
        type={ver ? 'text' : 'password'}
        autoComplete="current-password"
        value={campos.contrasena}
        onChange={cambiar}
        error={errores.contrasena}
        icono={LockKeyhole}
        accion={
          <IconButton
            icon={ver ? EyeOff : Eye}
            label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            aria-pressed={ver}
            className="size-10!"
            onClick={() => setVer((v) => !v)}
          />
        }
      />
      {fallo && (
        <p role="alert" className="text-error flex items-center gap-2 text-sm font-medium">
          <CircleX aria-hidden className="size-4 shrink-0" /> {fallo}
        </p>
      )}
      <Button type="submit" loading={cargando} size="lg">
        Ingresar
      </Button>
    </form>
  )
}
