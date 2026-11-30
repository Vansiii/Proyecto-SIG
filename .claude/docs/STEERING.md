# STEERING.md — Dirección técnica

Decisiones de arquitectura, stack y convenciones. Cambiar algo aquí requiere una decisión registrada en [MEMORY.md](MEMORY.md) (sección Decisiones).

## 1. Arquitectura

Cliente-servidor en tres niveles (documento §3.1), monorepo:

```
Navegador (PC / celular)                Servidor UAGRM (Docker Compose)
┌───────────────────────────┐  HTTPS   ┌─────────────┐   ┌──────────────┐   ┌──────────────────────────┐
│ web/  React + Vite +       │ ───────▶ │ Nginx (web) │──▶│ api/ Express │──▶│ db/ PostgreSQL 16 +      │
│ Tailwind + Leaflet         │  /api/*  │ estáticos   │   │ :3000        │   │ PostGIS 3.4 + pgRouting  │
│ GPS / brújula del celular  │          └─────────────┘   └──────────────┘   │ :5432 (solo red interna) │
└──────────┬────────────────┘                                                └──────────────────────────┘
           └── teselas ──▶ OpenStreetMap (servicio externo)
```

Correspondencia PUDS → código (documento §3.3):

| Análisis (BCE) | Diseño | Dónde vive |
|---|---|---|
| Boundary `IUxxx` | Componente React | `web/src/features/<feature>/components/` |
| Control `Ctrlxxx` | Controlador Express | `api/src/modules/<modulo>/<modulo>.controller.js` |
| Entity | Repositorio (node-postgres) | `api/src/modules/<modulo>/<modulo>.repository.js` |
| Paquete de análisis | Feature (web) / módulo (api) | ver §3 |

## 2. Stack

| Capa | Tecnología | Notas |
|---|---|---|
| Lenguaje | JavaScript ES2022+ (JSX), ESM | Igual que el documento. JSDoc para tipar funciones públicas de `shared/`. |
| Cliente | React 18 + Vite | Versión exacta se fija al hacer el scaffold (T-002). |
| Estilos | Tailwind CSS v4 (`@tailwindcss/vite`) | Sin CSS-in-JS. Tokens en `@theme` de `index.css`. |
| Mapa | Leaflet 1.9 + react-leaflet | **La versión mayor de react-leaflet debe coincidir con React** (v4 ↔ React 18, v5 ↔ React 19). |
| Dibujo | leaflet-draw 1.0 vía hook propio `useLeafletDraw` | No usar `react-leaflet-draw` (sin mantenimiento). |
| Ruteo | react-router | Rutas públicas y `/admin/*` protegidas. |
| Datos servidor | TanStack Query | Caché, reintento ("Reintentar" de CU-06 A2) e invalidación tras guardar en admin. |
| Estado global | React Context solo para sesión (auth) | Nada de Redux/Zustand salvo decisión registrada. |
| Formularios | Formularios controlados + validadores en `shared/lib/validators.js` | Sin librería de formularios mientras sean ≤ 10 campos. |
| API | Node 20 LTS + Express 4 | `pg`, `jsonwebtoken`, `bcrypt`, `pdfkit`, `exceljs`. |
| BD | PostgreSQL 16 + PostGIS 3.4 + pgRouting 3.6 | Imagen Docker `pgrouting/pgrouting` con la versión fijada. |
| UI y movimiento | `motion`, `lucide-react`, Radix UI (dialog, tabs, tooltip, dropdown-menu, switch, toggle-group), `vaul`, `sonner`, `cmdk`, `@fontsource-variable/{fraunces,plus-jakarta-sans}` | D12. Diseño en `.claude/docs/DESIGN_SYSTEM.md` |
| Interoperabilidad ArcMap | GDAL ≥ 3.8 (`ogrinfo`, `ogr2ogr`) + `p7zip` en el contenedor `api`; `multer` para subir archivos | D13. Skill `arcmap-interop` |
| Tests | Vitest + React Testing Library (web), Vitest + supertest (api) | |
| Calidad | ESLint (flat config) + Prettier | `npm run lint` debe pasar antes de commit. |

## 3. Estructura de carpetas

### `web/` — feature-based

```
web/
├── index.html
├── vite.config.js            # alias '@' → src, proxy /api → :3000
├── .env.example              # VITE_API_URL, VITE_TILE_URL
└── src/
    ├── main.jsx
    ├── index.css             # @import "tailwindcss"; @theme { colores por tipo de órgano }
    ├── app/
    │   ├── App.jsx           # providers (QueryClient, AuthProvider, Router)
    │   └── router.jsx        # rutas públicas + /admin protegidas
    ├── pages/                # composición; sin lógica de negocio
    │   ├── InicioPage.jsx                  # portada (DESIGN_SYSTEM §11.1.1)
    │   ├── MapaPage.jsx                    # P-01/P-02/P-03 (CU-06..09)
    │   ├── LoginPage.jsx                   # P-04 (CU-01)
    │   ├── AdminPage.jsx                   # P-05 (CU-02..05, CU-11)
    │   ├── TablaInfraestructuraPage.jsx    # P-06 (CU-10)
    │   ├── CapasArcmapPage.jsx             # CU-12/CU-13 (admin)
    │   └── DisenoPage.jsx                  # guía viva del sistema de diseño (solo en desarrollo)
    ├── features/             # un paquete de análisis = una o más features
    │   ├── mapa/             # CU-06: MapaView, CapaOrganos, CapaSenderos, CapaPuntos, Leyenda, ControlCapas
    │   ├── busqueda/         # CU-07: Buscador
    │   ├── ficha/            # CU-08: FichaOrgano, BotonQueHayAqui
    │   ├── rutas/            # CU-09: RutaView, PanelIndicaciones
    │   ├── auth/             # CU-01: LoginForm, AuthProvider, ProtectedRoute, useAuth
    │   ├── organos-admin/    # CU-02/04/05: ListaOrganos, FormOrgano, FormAtributos, PanelSuperficie
    │   ├── digitalizacion/   # CU-03: EditorMapa, useLeafletDraw
    │   ├── senderos/         # CU-11: EditorSenderos
    │   ├── reportes/         # CU-10: TablaInfraestructura, BotonesExportar
    │   ├── recorrido/        # T-014: RecorridoOrganos (tour guiado)
    │   ├── capas-externas/   # CU-06/08 ext.: CapaExterna, FichaEntidadExterna (público)
    │   └── interop/          # CU-12/13: Dropzone, StepperImportacion, RevisionCapas, ExportarDialog (admin)
    │       # cada feature: components/  hooks/  api.js  index.js (API pública de la feature)
    └── shared/
        ├── api/client.js     # fetch con baseURL, token JWT, manejo de errores → ApiError
        ├── components/ui/    # catálogo de DESIGN_SYSTEM §10 (Button, IconButton, BottomSheet, SidePanel, Toast…)
        ├── components/map/   # MarcadorIcono, Pin, MapControls (compartidos entre mapa público y editores)
        ├── hooks/            # useGeolocation, useDeviceOrientation, useDebounce
        ├── lib/              # geo.js (lng/lat ↔ lat/lng), format.js, validators.js
        └── config/           # constants.js, tiposOrgano.js (color, glifo, etiqueta), motion.js (springs, variantes), basemaps.js
```

**Reglas de dependencias (web):**
- `pages → features → shared`. Nunca al revés.
- Una feature importa de otra **solo** por su `index.js`. Prohibido `features/x/components/...` desde fuera de `x`.
- Las llamadas HTTP viven en `features/<f>/api.js` (funciones puras) y se consumen con hooks `useQuery/useMutation` en `features/<f>/hooks/`.
- Componentes de presentación sin fetch; reciben props.

### `api/` — por módulo (paquetes del análisis)

```
api/
├── .env.example              # DATABASE_URL, JWT_SECRET, JWT_EXPIRES_IN, CORS_ORIGIN, PORT
└── src/
    ├── server.js             # arranque
    ├── app.js                # express(), middlewares, montaje de routers (testeable sin listen)
    ├── config/env.js         # lee y valida variables de entorno (falla al arrancar si faltan)
    ├── db/pool.js            # pg.Pool único
    ├── middlewares/          # auth.js (verifica JWT), error.js, validate.js
    ├── lib/                  # geojson.js (FeatureCollection), http-errors.js
    └── modules/
        ├── auth/             # CU-01
        ├── organos/          # CU-02, CU-04, CU-07, CU-08
        ├── geometria/        # CU-03, CU-05 (ambientes y puntos del órgano)
        ├── capas/            # CU-06
        ├── senderos/         # CU-11 (senderos + puntos de seguridad + reconstrucción de topología)
        ├── rutas/            # CU-09
        ├── reportes/         # CU-10
        ├── interop/          # CU-12: analizar e importar (GDAL); CU-13: exportar
        └── capas-externas/   # listado, GeoJSON y gestión de capas importadas
            # cada módulo: <m>.routes.js  <m>.controller.js  <m>.repository.js  <m>.test.js
```

Capas: `routes` (HTTP + middlewares) → `controller` (valida, orquesta, responde) → `repository` (SQL parametrizado). El SQL vive **solo** en repositorios.

### `db/`

```
db/
├── init/001_schema.sql       # script del documento §3.2.2.2 + mejoras registradas en MEMORY
├── init/002_seed_organos.sql
├── migrations/               # NNN_descripcion.sql, solo hacia adelante (002_capas_externas.sql: D15)
└── seeds/geojson/            # capas digitalizadas en QGIS (EPSG:4326)
```

## 4. Contrato de la API (v1)

Base `/api`. JSON. Geometrías en GeoJSON (RFC 7946, `[lng, lat]`). 🔒 = requiere `Authorization: Bearer <jwt>`.

| Método y ruta | CU | Respuesta |
|---|---|---|
| `POST /auth/login` `{correo, contrasena}` | 01 | `200 {token, usuario}` · `401 "Credenciales incorrectas"` |
| `GET /capas` | 06 | `200 {organos, ambientes, senderos, puntos}` (cada una FeatureCollection) |
| `GET /organos` | 02 | `200 [OrganoResumen]` (públicos: solo activos; 🔒 con `?todos=1`) |
| `GET /organos/buscar?q=&tipo=` | 07 | `200 [OrganoResumen]` (ILIKE sobre nombre) |
| `GET /organos/:id` | 08 | `200 Ficha` (incluye `superficieTotalM2`) · `404` |
| `GET /organos/cercano?lat=&lng=&rumbo=` | 08 A1 | `200 Ficha` · `404` |
| 🔒 `POST /organos` · `PUT /organos/:id` | 02, 04 | `201/200 Organo` · `409` nombre duplicado · `422` formato |
| 🔒 `DELETE /organos/:id` | 02 A2 | `204` (baja lógica: `estado='inactivo'`) |
| 🔒 `PUT /organos/:id/geometria` `{ambientes: FC, puntos: FC}` | 03 | `200` · `422` polígono inválido o fuera del campus |
| 🔒 `PUT /ambientes/:id` `{tipoAmbiente, clasificacion}` | 05 | `200 Ambiente` |
| 🔒 `GET/POST/PUT/DELETE /senderos[/:id]` | 11 | Feature / `204`; reconstruye topología al escribir |
| 🔒 `GET/POST/PUT/DELETE /puntos[/:id]` | 11 | Feature / `204` |
| `GET /rutas?origen=lng,lat&destino=<idOrgano>` | 09 | `200 {ruta: Feature<LineString>, distanciaM, tiempoMin, seguridad: FC}` · `404` sin camino |
| 🔒 `GET /reportes/infraestructura?formato=json\|pdf\|xlsx` | 10 | JSON `{filas, totalM2}` o archivo |
| 🔒 `POST /interop/analizar` (multipart `archivo`, `encoding?`) | 12 | `200 {idCarga, formato, capas: [{nombre, tipoGeometria, total, srid, campos, extension, muestra}], omitidas: [{nombre, motivo}]}` · `415` formato no admitido (con instrucción para `.mxd`/`.lyr`/`.mdb`) · `413` tamaño |
| 🔒 `POST /interop/importar` `{idCarga, capas: [{nombreOrigen, nombre, grupoOrigen, campoEtiqueta, sridSiFalta, encoding}]}` | 12 | `201 [CapaExterna]` |
| `GET /capas-externas` | 06 ext. | `200 [CapaExterna]` (públicas: solo `visible_publico`; 🔒 todas) |
| `GET /capas-externas/:id/geojson?bbox=` | 06 ext. | `200 FeatureCollection` |
| 🔒 `PUT /capas-externas/:id` `{nombre, grupoOrigen, estilo, visiblePublico, campoEtiqueta}` · `DELETE /capas-externas/:id` | 12 | `200` · `204` |
| `GET /exportar?capas=organos,ambientes,senderos,puntos,ext:<id>&formato=shp\|gdb\|kml\|geojson&srid=4326\|32720` | 13 | Archivo `.zip`/`.kml`/`.geojson` (en público, solo capas públicas) |

Errores: `{ "error": { "codigo": "NOMBRE_DUPLICADO", "mensaje": "texto para el usuario", "campos": {} } }`.

Constantes de dominio (no cambiar sin ADR): velocidad a pie **1,2 m/s** (decisión propia), radio de seguridad en ruta **30 m**, tolerancia de conexión de senderos **1 m**, clasificación **< 100 / 100–500 / > 500 m²**.

## 5. Convenciones de código

**General**
- Nombres de dominio en español del documento: `organo`, `ambiente`, `puntoInteres`, `sendero`, `ruta`. Tipos de BD tal cual: `corte_electoral`, `defensoria_universitaria`, `guarderia`, `canal_tv`, `tribunal_justicia`, `contraloria` (D11).
- API JSON en camelCase; BD en snake_case. Mapear en el repositorio.
- Funciones pequeñas, una responsabilidad. Sin código muerto ni comentarios obvios. Comentario solo para el *por qué*.
- Atajos deliberados con techo conocido se marcan `// ponytail: <techo> — <cómo mejorar>`.

**React**
- Componentes funcionales, un componente por archivo, `PascalCase.jsx`; hooks `useCamelCase.js`.
- Props explícitas; sin `defaultProps`. Estado lo más local posible.
- Tailwind en `className`; para variantes usa un objeto de mapeo, no strings concatenados largos. Extrae a `shared/components/ui` al **segundo** uso, no antes.
- Mobile-first: estilos base para 375 px, `md:`/`lg:` para escritorio. Áreas táctiles ≥ 44 px.
- Accesibilidad: elementos semánticos (`button`, `label`, `nav`), `aria-label` en controles de ícono, foco visible, contraste AA. El mapa no debe atrapar el foco del teclado.
- Toda vista con datos remotos maneja los estados **cargando / error con Reintentar / vacío**.

**Mapa**
- Colores e íconos por tipo de órgano en un solo lugar: `shared/config/tiposOrgano.js`. Leyenda y capas leen de ahí.
- Centro y zoom inicial del campus en `shared/config/constants.js`.
- Ver skill `leaflet-map`.

**API**
- SQL siempre parametrizado (`$1`), nunca concatenado.
- Validar entrada en el borde (middleware `validate`). Validar GeoJSON (tipo, cerrado, `ST_IsValid`, `ST_Within` del límite del campus) **en la BD**.
- Controladores sin `try/catch` repetido: wrapper async + middleware de errores.
- Ver skills `api-endpoint` y `postgis-sql`.

**Git**
- Ramas: `main` (estable), `feat/T-xxx-nombre`, `fix/...`. Conventional Commits en español con CU/T: `feat(rutas): ruta más corta con pgr_dijkstra (CU-09, T-041)`.

## 6. Calidad y pruebas

| Qué | Cómo |
|---|---|
| Lógica pura (validadores, geo utils, clasificación) | Test unitario Vitest |
| Componentes con lógica (Buscador, LoginForm, FichaOrgano) | RTL: render + interacción + estados |
| Endpoints | supertest contra `app.js`; BD real en Docker para repositorios espaciales |
| Rutas y superficies | Test con geometrías de seed conocidas (resultado esperado calculado a mano/QGIS) |
| Campo (CU-08, CU-09) | Checklist manual en el campus desde celular (T-063) |

No se prueba: estilos, componentes de presentación triviales, Leaflet en sí.

## 7. Seguridad

- JWT firmado con `JWT_SECRET` (≥ 32 bytes, solo en `.env`), expira en 8 h, payload `{sub, rol}`. Guardado en `sessionStorage` (decisión: simple; el sitio público no ejecuta contenido de terceros).
- bcrypt costo 10. Mensaje de login genérico ("Credenciales incorrectas") sin revelar si existe el correo.
- CORS restringido a `CORS_ORIGIN`. `helmet` en la API. Límite de body JSON 1 MB (las subidas multipart de CU-12 tienen su propio límite).
- En producción solo se expone 443; 5432 únicamente a red interna (QGIS).
- Geolocalización y brújula requieren **HTTPS** (o `localhost`).
- **Subida de archivos (CU-12):** solo admin, ≤ 100 MB, lista blanca de extensiones, control de zip slip y zip bomb, GDAL vía `execFile` con argumentos (sin shell) y timeout, directorio temporal por carga que se borra siempre. Detalle en la skill `arcmap-interop`.
