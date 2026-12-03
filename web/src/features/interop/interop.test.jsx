import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { rutas } from '@/app/router.jsx'
import { AuthProvider } from '@/features/auth'
import Toaster from '@/shared/components/ui/Toaster.jsx'
import { lejosDeSantaCruz, textoResumen } from './revision.js'

const CAMPUS = [-63.2, -17.78, -63.19, -17.77]
const ANALISIS = {
  idCarga: '0b6f7c1e-1d2a-4c3b-9e8f-123456789abc',
  formato: 'filegdb',
  capas: [
    {
      nombre: 'Modulo',
      tipoGeometria: 'MultiPolygon',
      total: 38,
      srid: 32720,
      campos: [
        { nombre: 'codigo', tipo: 'String', alias: null },
        { nombre: 'nombre', tipo: 'String', alias: 'Nombre del módulo' },
      ],
      extension: CAMPUS,
      muestra: [{ codigo: '225', nombre: 'Pabellón 225' }],
    },
    {
      nombre: 'OrganoEspecial',
      tipoGeometria: 'Point',
      total: 6,
      srid: null,
      campos: [{ nombre: 'nombre', tipo: 'String', alias: null }],
      extension: null,
      muestra: [{ nombre: 'Guardería' }],
    },
    {
      nombre: 'Lejana',
      tipoGeometria: 'LineString',
      total: 2,
      srid: 4326,
      campos: [],
      extension: [-68.2, -16.6, -68.1, -16.5],
      muestra: [],
    },
  ],
  omitidas: [{ nombre: 'Facultad', motivo: 'sin geometría' }],
}
const capaExterna = (id, nombre, totalEntidades, grupoOrigen = 'Grupo 4') => ({
  id,
  nombre,
  totalEntidades,
  grupoOrigen,
  estilo: { color: '#64748B' },
  campoEtiqueta: 'nombre',
})

// XMLHttpRequest falso: el test decide cuándo avanza la subida y qué responde.
class XhrFalso {
  static ultimo
  static enviados = []
  upload = {}
  open(metodo, url) {
    this.url = url
  }
  setRequestHeader() {}
  send(datos) {
    XhrFalso.enviados.push(datos)
    XhrFalso.ultimo = this
  }
  progreso(v) {
    this.upload.onprogress({ lengthComputable: true, loaded: v * 100, total: 100 })
  }
  responder(status, cuerpo) {
    this.upload.onload?.()
    this.status = status
    this.responseText = JSON.stringify(cuerpo)
    this.onload()
  }
}

let peticiones
function montar(responder) {
  peticiones = []
  XhrFalso.enviados = []
  vi.stubGlobal('XMLHttpRequest', XhrFalso)
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url, op = {}) => {
      peticiones.push({ url, metodo: op.method ?? 'GET', cuerpo: op.body && JSON.parse(op.body) })
      // T-073: la página también lista las capas ya importadas.
      if (url === '/api/capas-externas' && (op.method ?? 'GET') === 'GET') return new Response('[]')
      const [status, cuerpo] = responder(url, op)
      return new Response(JSON.stringify(cuerpo), { status })
    }),
  )
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <Toaster />
      <AuthProvider>
        <RouterProvider
          router={createMemoryRouter(rutas, { initialEntries: ['/admin/capas-arcmap'] })}
        />
      </AuthProvider>
    </QueryClientProvider>,
  )
}

const archivo = new File(['PK'], 'UAGRM.gdb.zip', { type: 'application/zip' })
async function subirYAnalizar(user, respuesta = [200, ANALISIS]) {
  await user.upload(await screen.findByLabelText('Archivo de ArcMap'), archivo)
  await act(async () => XhrFalso.ultimo.responder(...respuesta))
}
const tarjeta = (nombre) => screen.getByRole('article', { name: nombre })

beforeEach(() => {
  sessionStorage.clear()
  localStorage.clear()
  sessionStorage.setItem('sig_token', 't')
  sessionStorage.setItem(
    'sig_usuario',
    JSON.stringify({ id: 1, nombre: 'Ana', rol: 'administrador' }),
  )
})
afterEach(() => vi.unstubAllGlobals())

describe('Capas ArcMap: subir y analizar (T-071 S1)', () => {
  it('Dropzone con la tabla de formatos; stepper en «Subir»', async () => {
    montar(() => [200, []])
    expect(await screen.findByRole('heading', { name: 'Capas ArcMap' })).toBeInTheDocument()
    expect(screen.getByText('Arrastra aquí el archivo del otro grupo')).toBeInTheDocument()
    expect(screen.getByText('Pide: File → Share As → Map Package (.mpk)')).toBeInTheDocument()
    const pasos = within(
      screen.getByRole('list', { name: 'Pasos de la importación' }),
    ).getAllByRole('listitem')
    expect(pasos.map((p) => p.textContent)).toEqual([
      '1Subir',
      '2Analizar',
      '3Revisar capas',
      '4Importar',
    ])
    expect(pasos[0]).toHaveAttribute('aria-current', 'step')
  })

  it('progreso de subida real (XHR) y luego «Analizar»; manda el archivo en el campo «archivo»', async () => {
    const user = userEvent.setup()
    montar(() => [200, []])
    await user.upload(await screen.findByLabelText('Archivo de ArcMap'), archivo)
    act(() => XhrFalso.ultimo.progreso(0.5))
    expect(screen.getByRole('progressbar', { name: /Subiendo «UAGRM.gdb.zip»/ })).toHaveAttribute(
      'aria-valuenow',
      '50',
    )
    act(() => XhrFalso.ultimo.progreso(1))
    expect(screen.getByRole('progressbar', { name: /Analizando/ })).toBeInTheDocument()
    expect(screen.getByRole('listitem', { current: 'step' })).toHaveTextContent('Analizar')
    expect(XhrFalso.ultimo.url).toBe('/api/interop/analizar')
    expect(XhrFalso.enviados[0].get('archivo').name).toBe('UAGRM.gdb.zip')
    await act(async () => XhrFalso.ultimo.responder(200, ANALISIS))
    expect(screen.getByRole('listitem', { current: 'step' })).toHaveTextContent('Revisar capas')
    // la Dropzone ya no está: el foco no se pierde en <body>
    expect(document.activeElement).not.toBe(document.body)
    expect(document.activeElement).toHaveTextContent(/^UAGRM\.gdb\.zip: 3 capas con geometría\.$/)
  })

  it('A1: formato no admitido → la instrucción del servidor en la Dropzone', async () => {
    const user = userEvent.setup()
    montar(() => [200, []])
    await subirYAnalizar(user, [
      415,
      {
        error: {
          codigo: 'FORMATO_NO_ADMITIDO',
          mensaje: 'Pide al grupo: File → Share As → Map Package (.mpk).',
        },
      },
    ])
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Pide al grupo: File → Share As → Map Package (.mpk).',
    )
    expect(screen.getByRole('listitem', { current: 'step' })).toHaveTextContent('Subir')
  })
})

describe('Capas ArcMap: revisar (T-071 S2)', () => {
  it('una tarjeta por capa con tipo, total, SRID, vista previa; omitidas avisadas', async () => {
    const user = userEvent.setup()
    montar(() => [200, []])
    await subirYAnalizar(user)
    const modulo = tarjeta('Modulo')
    expect(modulo).toHaveTextContent('Polígonos · 38 elementos · EPSG:32720')
    expect(within(modulo).getByRole('cell', { name: 'Pabellón 225' })).toBeInTheDocument()
    expect(within(modulo).getByLabelText('Campo etiqueta')).toHaveValue('nombre')
    expect(within(modulo).queryByLabelText('Sistema de referencia (SRID)')).not.toBeInTheDocument()
    expect(screen.getByText(/Se omiten: Facultad \(sin geometría\)/)).toBeInTheDocument()
  })

  it('A2: sin SRID → selector con 32720 por defecto; lejos de Santa Cruz → «¿SRID correcto?»', async () => {
    const user = userEvent.setup()
    montar(() => [200, []])
    await subirYAnalizar(user)
    const organo = tarjeta('OrganoEspecial')
    expect(organo).toHaveTextContent('sin sistema de referencia')
    expect(within(organo).getByLabelText('Sistema de referencia (SRID)')).toHaveValue('32720')
    expect(within(tarjeta('Lejana')).getByRole('status')).toHaveTextContent('¿SRID correcto?')
    expect(within(tarjeta('Modulo')).queryByText(/SRID correcto/)).not.toBeInTheDocument()
  })

  it('A3: cambiar la codificación vuelve a analizar con `encoding` y conserva lo escrito', async () => {
    const user = userEvent.setup()
    montar(() => [200, []])
    await subirYAnalizar(user)
    const nombre = within(tarjeta('Modulo')).getByLabelText('Nombre de la capa')
    await user.clear(nombre)
    await user.type(nombre, 'Módulos G4')
    await user.selectOptions(
      within(tarjeta('Modulo')).getByLabelText('Codificación de los textos'),
      'CP1252',
    )
    expect(XhrFalso.enviados).toHaveLength(2)
    expect(XhrFalso.enviados[1].get('encoding')).toBe('CP1252')
    await act(async () => XhrFalso.ultimo.responder(200, ANALISIS))
    expect(within(tarjeta('Modulo')).getByLabelText('Nombre de la capa')).toHaveValue('Módulos G4')
  })
})

describe('Capas ArcMap: importar y resumen (T-071 S3, S4)', () => {
  const importado = [capaExterna(1, 'Módulos G4', 38), capaExterna(2, 'OrganoEspecial', 6)]

  async function hastaImportar(user, respuesta = [201, importado]) {
    montar((url, op) => {
      if (url === '/api/interop/importar') return respuesta
      if (op.method === 'PUT') return [200, { visiblePublico: true }]
      return [200, { type: 'FeatureCollection', features: [] }]
    })
    await subirYAnalizar(user)
    const modulo = tarjeta('Modulo')
    await user.clear(within(modulo).getByLabelText('Nombre de la capa'))
    await user.type(within(modulo).getByLabelText('Nombre de la capa'), 'Módulos G4')
    await user.type(within(modulo).getByLabelText('Grupo de origen'), 'Grupo 4')
    await user.click(within(tarjeta('Lejana')).getByLabelText('Importar esta capa'))
    expect(screen.getByText('2 de 3 capas elegidas')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Importar 2 capas' }))
  }

  it('manda solo las elegidas con nombre, grupo, etiqueta y SRID solo donde falta', async () => {
    const user = userEvent.setup()
    await hastaImportar(user)
    const { cuerpo } = peticiones.find((p) => p.url === '/api/interop/importar')
    expect(cuerpo).toEqual({
      idCarga: ANALISIS.idCarga,
      capas: [
        {
          nombreOrigen: 'Modulo',
          nombre: 'Módulos G4',
          grupoOrigen: 'Grupo 4',
          campoEtiqueta: 'nombre',
        },
        {
          nombreOrigen: 'OrganoEspecial',
          nombre: 'OrganoEspecial',
          campoEtiqueta: 'nombre',
          sridSiFalta: 32720,
        },
      ],
    })
  })

  it('S4: resumen con el texto de ux-patterns; el grupo queda para autocompletar', async () => {
    const user = userEvent.setup()
    await hastaImportar(user)
    expect(
      await screen.findByText(
        'Importamos 2 capas (44 elementos) de «Grupo 4». Ya puedes verlas en el mapa.',
      ),
    ).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem('sig_grupos_origen'))).toEqual(['Grupo 4'])
  })

  it('«Publicar en el mapa público» hace PUT visiblePublico de cada capa', async () => {
    const user = userEvent.setup()
    await hastaImportar(user)
    await user.click(await screen.findByRole('button', { name: 'Publicar en el mapa público' }))
    expect(
      await screen.findByRole('button', { name: 'Publicadas en el mapa público' }),
    ).toBeDisabled()
    const puts = peticiones.filter((p) => p.metodo === 'PUT')
    expect(puts.map((p) => [p.url, p.cuerpo])).toEqual([
      ['/api/capas-externas/1', { visiblePublico: true }],
      ['/api/capas-externas/2', { visiblePublico: true }],
    ])
  })

  it('«Ver en el mapa» pide el GeoJSON de las capas importadas', async () => {
    const user = userEvent.setup()
    await hastaImportar(user)
    await user.click(await screen.findByRole('button', { name: 'Ver en el mapa' }))
    await vi.waitFor(() =>
      expect(peticiones.map((p) => p.url)).toEqual(
        expect.arrayContaining(['/api/capas-externas/1/geojson', '/api/capas-externas/2/geojson']),
      ),
    )
  })

  it('una capa falla: se informa y «Revisar y reintentar» deja elegida solo esa', async () => {
    const user = userEvent.setup()
    await hastaImportar(user, [
      201,
      [
        capaExterna(1, 'Módulos G4', 38),
        {
          nombreOrigen: 'OrganoEspecial',
          error: { codigo: 'CONVERSION_FALLIDA', mensaje: 'GDAL no pudo convertir la capa' },
        },
      ],
    ])
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'OrganoEspecial: GDAL no pudo convertir la capa',
    )
    expect(screen.getByText(/Importamos 1 capa \(38 elementos\)/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Revisar y reintentar' }))
    expect(screen.getByText('1 de 3 capas elegidas')).toBeInTheDocument()
    expect(within(tarjeta('OrganoEspecial')).getByLabelText('Importar esta capa')).toBeChecked()
  })

  it('422 con campos por capa → el error aparece en su tarjeta', async () => {
    const user = userEvent.setup()
    await hastaImportar(user, [
      422,
      {
        error: {
          codigo: 'DATOS_INVALIDOS',
          mensaje: 'Revisa los datos de las capas',
          campos: { 'capas[1].nombre': 'Nombre obligatorio' },
        },
      },
    ])
    expect(
      await within(tarjeta('OrganoEspecial')).findByText('Nombre obligatorio'),
    ).toBeInTheDocument()
  })
})

describe('revision.js', () => {
  it('lejosDeSantaCruz: campus no, La Paz sí, sin extensión no', () => {
    expect(lejosDeSantaCruz(CAMPUS)).toBe(false)
    expect(lejosDeSantaCruz([-68.2, -16.6, -68.1, -16.5])).toBe(true)
    expect(lejosDeSantaCruz(null)).toBe(false)
  })
  it('textoResumen: singular y sin grupo', () => {
    expect(textoResumen([{ totalEntidades: 1, grupoOrigen: null }])).toBe(
      'Importamos 1 capa (1 elemento). Ya puedes verla en el mapa.',
    )
  })
})
