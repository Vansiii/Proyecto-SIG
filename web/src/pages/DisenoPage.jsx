import { motion, MotionConfig, AnimatePresence } from 'motion/react'
import { Layers, MapPin, Ruler, Search, Sun, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import Badge from '@/shared/components/ui/Badge.jsx'
import Button from '@/shared/components/ui/Button.jsx'
import Card from '@/shared/components/ui/Card.jsx'
import Chip from '@/shared/components/ui/Chip.jsx'
import { ConfirmDialog } from '@/shared/components/ui/Dialog.jsx'
import EmptyState from '@/shared/components/ui/EmptyState.jsx'
import Field from '@/shared/components/ui/Field.jsx'
import IconButton from '@/shared/components/ui/IconButton.jsx'
import Skeleton from '@/shared/components/ui/Skeleton.jsx'
import StatTile from '@/shared/components/ui/StatTile.jsx'
import Switch from '@/shared/components/ui/Switch.jsx'
import { Tabs } from '@/shared/components/ui/Tabs.jsx'
import { fadeUp, springs, stagger } from '@/shared/config/motion.js'
import { TIPOS_ORGANO } from '@/shared/config/tiposOrgano.js'
import { useTema } from '@/shared/hooks/useTema.js'

const ESCALAS = ['rojo', 'azul', 'celeste', 'niebla']
const PASOS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]

const Seccion = ({ titulo, children }) => (
  <section className="space-y-3">
    <h2 className="font-display text-[22px] leading-7 font-semibold">{titulo}</h2>
    {children}
  </section>
)

export default function DisenoPage() {
  const { tema, alternar } = useTema()
  const [reducido, setReducido] = useState(false)
  const [confirmar, setConfirmar] = useState(false)
  const [activo, setActivo] = useState('corte_electoral')
  const [ciclo, setCiclo] = useState(0)

  return (
    <MotionConfig reducedMotion={reducido ? 'always' : 'user'}>
      <main className="mx-auto max-w-4xl space-y-10 p-4 md:p-8">
        <header className="aurora flex flex-wrap items-center justify-between gap-3 rounded-xl p-6 text-white">
          <h1 className="font-display text-[28px] leading-[34px] font-semibold">
            Campus Vivo · guía viva
          </h1>
          <div className="flex items-center gap-4">
            <Switch label="Movimiento reducido" checked={reducido} onCheckedChange={setReducido} />
            <IconButton
              icon={Sun}
              label="Cambiar tema"
              glass
              onClick={(e) => alternar(e.currentTarget)}
            />
          </div>
        </header>
        <p className="text-text-muted">Tema actual: {tema}. Solo disponible en desarrollo.</p>

        <Seccion titulo="Paleta">
          {ESCALAS.map((e) => (
            <div key={e} className="flex overflow-hidden rounded-md">
              {PASOS.map((p) => (
                <div
                  key={p}
                  title={`${e}-${p}`}
                  className="h-10 flex-1"
                  style={{ background: `var(--color-${e}-${p})` }}
                />
              ))}
            </div>
          ))}
        </Seccion>

        <Seccion titulo="Tipografía">
          <p className="font-display text-[40px] leading-[44px] font-semibold">Display Fraunces</p>
          <p className="font-display text-[22px] leading-7 font-semibold">Nombre del órgano (h2)</p>
          <p>Texto general en Plus Jakarta Sans, 16/24.</p>
          <p className="text-text-muted text-sm">Metadatos 14/20 · (sin dato)</p>
          <p className="text-[32px] leading-9 font-extrabold tabular-nums">230 m · 3 min</p>
        </Seccion>

        <Seccion titulo="Botones (M11)">
          <div className="flex flex-wrap gap-2">
            {['primary', 'secondary', 'ghost', 'glass', 'danger'].map((v) => (
              <Button key={v} variant={v} icon={MapPin}>
                {v}
              </Button>
            ))}
            <Button loading>Guardando</Button>
            <Button disabled>Deshabilitado</Button>
            <Button size="sm">sm 36</Button>
            <Button size="lg">lg 52</Button>
          </div>
          <div className="flex gap-2">
            <IconButton icon={Search} label="Buscar" />
            <IconButton icon={Layers} label="Capas" glass />
          </div>
        </Seccion>

        <Seccion titulo="Chips, badges y tarjetas">
          <div className="flex flex-wrap gap-2">
            {Object.entries(TIPOS_ORGANO).map(([k, { etiqueta, color, Glifo }]) => (
              <Chip
                key={k}
                icon={Glifo}
                color={color}
                selected={activo === k}
                onClick={() => setActivo(k)}
              >
                {etiqueta.split(' ')[0]}
              </Chip>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="abierto" /> <Badge variant="pronto" /> <Badge variant="cerrado" />{' '}
            <Badge variant="nuevo" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Card interactive>Tarjeta con hover</Card>
            <Card selected>Tarjeta seleccionada</Card>
          </div>
        </Seccion>

        <Seccion titulo="Formularios">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field
              label="Correo"
              help="El de tu cuenta de administrador"
              placeholder="nombre@uagrm.edu.bo"
            />
            <Field label="Contraseña" type="password" error="Credenciales incorrectas" />
            <Field label="Deshabilitado" disabled value="(sin dato)" readOnly />
          </div>
        </Seccion>

        <Seccion titulo="Estados">
          <div className="space-y-2">
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-4 w-full" />
          </div>
          <Card>
            <EmptyState title="No se encontraron resultados">Prueba con otro nombre.</EmptyState>
          </Card>
        </Seccion>

        <Seccion titulo="Pestañas, diálogo y toasts">
          <Tabs
            defaultValue="a"
            tabs={[
              { value: 'a', label: 'Explorar', content: <p>Contenido de Explorar</p> },
              { value: 'b', label: 'Ruta', content: <p>Contenido de Ruta</p> },
              { value: 'c', label: 'Capas', content: <p>Contenido de Capas</p> },
            ]}
          />
          <div className="flex flex-wrap gap-2">
            <Button variant="danger" icon={Trash2} onClick={() => setConfirmar(true)}>
              Dar de baja
            </Button>
            <Button variant="secondary" onClick={() => toast.success('Cambios guardados')}>
              Toast éxito
            </Button>
            <Button
              variant="ghost"
              onClick={() => toast.error('No pudimos guardar. Toca Reintentar.')}
            >
              Toast error
            </Button>
          </div>
          <ConfirmDialog
            open={confirmar}
            onOpenChange={setConfirmar}
            title="¿Dar de baja este órgano?"
            description="Dejará de verse en el mapa público. Podrás reactivarlo."
            confirmLabel="Dar de baja"
            danger
            onConfirm={() => {
              setConfirmar(false)
              toast.success('Órgano dado de baja')
            }}
          />
        </Seccion>

        <Seccion titulo="Animaciones (M6, M8)">
          <div className="grid gap-3 sm:grid-cols-2">
            <StatTile
              key={ciclo}
              valor={1240.5}
              decimales={1}
              unidad="m²"
              etiqueta="Superficie total"
              icon={Ruler}
            />
            <Button variant="secondary" onClick={() => setCiclo((c) => c + 1)}>
              Repetir contador
            </Button>
          </div>
          <motion.ul
            key={ciclo}
            variants={stagger()}
            initial="initial"
            animate="animate"
            className="space-y-2"
          >
            <AnimatePresence>
              {Object.values(TIPOS_ORGANO).map(({ etiqueta }) => (
                <motion.li key={etiqueta} variants={fadeUp} transition={springs.suave}>
                  <Card className="py-2">{etiqueta}</Card>
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        </Seccion>
      </main>
    </MotionConfig>
  )
}
