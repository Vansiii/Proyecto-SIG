import { ArrowLeft, ImagePlus } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { FichaContenido, useOrgano } from '@/features/mapa'
import Button from '@/shared/components/ui/Button.jsx'
import { ConfirmDialog } from '@/shared/components/ui/Dialog.jsx'
import EmptyState from '@/shared/components/ui/EmptyState.jsx'
import Field from '@/shared/components/ui/Field.jsx'
import Skeleton from '@/shared/components/ui/Skeleton.jsx'
import { avisoHorario, errorCorreo, errorFoto, errorTelefono } from '@/shared/lib/validators.js'
import { useGuardarOrgano, useSubirFoto } from './useOrganosAdmin.js'

const CAMPOS = ['responsable', 'horario', 'telefono', 'correo', 'servicios', 'bloque']
const VALIDADORES = { telefono: errorTelefono, correo: errorCorreo }
const vacioANull = (v) => v.trim() || null

function Formulario({ organo }) {
  const navigate = useNavigate()
  const guardar = useGuardarOrgano()
  const subir = useSubirFoto()
  const inicial = Object.fromEntries(CAMPOS.map((k) => [k, organo[k] ?? '']))
  const [datos, setDatos] = useState(inicial)
  const [errores, setErrores] = useState({})
  const [fotoUrl, setFotoUrl] = useState(organo.fotoUrl)
  const [descartar, setDescartar] = useState(false)
  const sucio = CAMPOS.some((k) => datos[k] !== inicial[k])
  const cambiar = (k) => (e) => setDatos((d) => ({ ...d, [k]: e.target.value }))
  const volver = () => navigate('/admin/organos')

  const enviar = (e) => {
    e.preventDefault()
    // A1: se marca cada campo con formato inválido y no se envía nada.
    const locales = Object.fromEntries(
      Object.entries(VALIDADORES)
        .map(([k, validar]) => [k, datos[k].trim() && validar(datos[k].trim())])
        .filter(([, mensaje]) => mensaje),
    )
    setErrores(locales)
    if (Object.keys(locales).length) return
    guardar.mutate(
      {
        id: organo.idOrgano,
        datos: {
          nombre: organo.nombre,
          tipo: organo.tipoOrgano,
          ...Object.fromEntries(CAMPOS.map((k) => [k, vacioANull(datos[k])])),
        },
      },
      {
        onSuccess: () => {
          toast.success('Atributos guardados')
          volver()
        },
        onError: (err) => {
          setErrores(err.campos ?? {})
          if (!Object.keys(err.campos ?? {}).length) toast.error(err.mensaje)
        },
      },
    )
  }

  const elegirFoto = (e) => {
    const archivo = e.target.files[0]
    e.target.value = ''
    if (!archivo) return
    const error = errorFoto(archivo)
    if (error) return toast.error(error)
    subir.mutate(
      { id: organo.idOrgano, archivo },
      {
        onSuccess: (r) => {
          setFotoUrl(r.fotoUrl)
          toast.success('Foto actualizada')
        },
        onError: (err) => toast.error(err.mensaje),
      },
    )
  }

  const vista = {
    ...organo,
    fotoUrl,
    ...Object.fromEntries(CAMPOS.map((k) => [k, vacioANull(datos[k])])),
  }
  const aviso = datos.horario.trim() ? avisoHorario(datos.horario.trim()) : null

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <form onSubmit={enviar} noValidate className="flex flex-col gap-6">
        <fieldset className="flex flex-col gap-4">
          <legend className="mb-2 text-lg font-semibold">Contacto</legend>
          <Field
            label="Responsable"
            value={datos.responsable}
            onChange={cambiar('responsable')}
            error={errores.responsable}
          />
          <Field
            label="Teléfono"
            inputMode="tel"
            value={datos.telefono}
            onChange={cambiar('telefono')}
            error={errores.telefono}
            help="7 u 8 dígitos; +591 opcional"
          />
          <Field
            label="Correo"
            type="email"
            value={datos.correo}
            onChange={cambiar('correo')}
            error={errores.correo}
          />
        </fieldset>
        <fieldset className="flex flex-col gap-4">
          <legend className="mb-2 text-lg font-semibold">Atención</legend>
          <Field
            label="Horario de atención"
            value={datos.horario}
            onChange={cambiar('horario')}
            error={errores.horario}
            help={aviso ?? 'Ej.: Lun-Vie 08:00-12:00 y 14:00-18:00'}
          />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="servicios" className="text-sm font-medium">
              Servicios que presta
            </label>
            <textarea
              id="servicios"
              rows={3}
              value={datos.servicios}
              onChange={cambiar('servicios')}
              className="bg-surface border-border rounded-md border p-3 text-base"
            />
          </div>
        </fieldset>
        <fieldset className="flex flex-col gap-4">
          <legend className="mb-2 text-lg font-semibold">Ubicación</legend>
          <Field
            label="Bloque o piso"
            value={datos.bloque}
            onChange={cambiar('bloque')}
            error={errores.bloque}
            maxLength={40}
          />
        </fieldset>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-lg font-semibold">Foto</legend>
          <label className="border-border hover:bg-surface-2 inline-flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-md border px-4 font-medium">
            <ImagePlus aria-hidden className="size-5" />
            {subir.isPending ? 'Subiendo…' : 'Elegir foto'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={elegirFoto}
              className="sr-only"
            />
          </label>
          <p className="text-text-muted text-sm">
            JPG, PNG o WebP, hasta 3 MB. Se guarda en cuanto la eliges.
          </p>
        </fieldset>
        <div className="flex gap-2">
          <Button type="submit" loading={guardar.isPending}>
            Guardar
          </Button>
          <Button variant="ghost" onClick={() => (sucio ? setDescartar(true) : volver())}>
            Cancelar
          </Button>
        </div>
      </form>

      <aside
        aria-label="Vista previa de la ficha pública"
        className="lg:sticky lg:top-6 lg:self-start"
      >
        <p className="text-text-muted mb-2 text-sm font-semibold uppercase">Vista previa</p>
        {/* inert: es solo una vista; sus botones no deben ser enfocables ni activables */}
        <div inert className="border-border bg-surface rounded-xl border p-3">
          <FichaContenido o={vista} />
        </div>
      </aside>

      <ConfirmDialog
        open={descartar}
        onOpenChange={setDescartar}
        title="¿Descartar los cambios?"
        description="Los datos que escribiste no se guardarán."
        confirmLabel="Descartar"
        danger
        onConfirm={volver}
      />
    </div>
  )
}

export default function AtributosPage() {
  const { id } = useParams()
  const { data: organo, isPending, isError } = useOrgano(id)
  const atras = (
    <Link
      to="/admin/organos"
      className="text-text-muted hover:text-text mb-3 inline-flex items-center gap-1 text-sm"
    >
      <ArrowLeft aria-hidden className="size-4" /> Órganos
    </Link>
  )
  return (
    <>
      {atras}
      {organo && (
        <h1 className="font-display mb-4 text-[28px] font-semibold">Atributos: {organo.nombre}</h1>
      )}
      {isPending && <Skeleton className="h-64" />}
      {isError && (
        <EmptyState title="No pudimos abrir este órgano">
          Puede estar inactivo o no existir.
        </EmptyState>
      )}
      {organo && <Formulario key={organo.idOrgano} organo={organo} />}
    </>
  )
}
